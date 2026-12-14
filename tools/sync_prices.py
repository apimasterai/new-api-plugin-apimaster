"""Audit the public catalog and preview or apply selected New API plugin overrides."""
import argparse
import getpass
import json
import math
import os
from pathlib import Path
import re
from urllib.parse import urlsplit

import requests

KEY = "apimasterai_apimaster"
OPTION = "billing_setting.plugin_billing_expr"
PATH = "/api/option/model_pricing"
NATIVE = {"gpt-6.2-astra", "gpt-6.2-sol", "text-embedding-3-small", "bge-m3"}


# Require a reviewed meter contract for each new media model.
METERS = {
    "billable_seconds video_resolution": ["MiniMax-H3", "grok-imagine-video-1.5", "magi-2", "veo-3.1-lite-generate-preview", "wan3.0-video", "wan3.0-video-prime", "wan3.0-video-prime-intl"],
    "image_count image_resolution layered reference_images": ["doubao-seedream-5-0-pro-260628", "doubao-seedream-5-5-261028"],
    "image_count image_resolution": ["gemini-3-pro-image", "gemini-3-pro-image-preview", "gemini-3.1-flash-image-preview", "gemini-nano-banana-2.1", "gemini-nano-banana-3", "gpt-image-2", "gpt-image-2.5-flare", "gpt-image-2.5-sunburst", "gpt-image-2.6-flare", "gpt-image-2.6-sunburst"],
    "image_count image_resolution quality reference_images": ["grok-imagine-image-2.0"],
    "billable_seconds input_seconds output_seconds video_resolution": ["happywan", "happywan-prime"],
    "generation_mode image_count image_resolution reference_images": ["kling-image-4.0"],
    "billable_seconds generation_mode": ["kling-v3-motion-control"],
    "billable_seconds reference_video video_resolution": ["kling-v4", "kling-v4-flash", "seedance-2.0", "seedance-2.0-fast", "seedance-2.0-mini", "seedance-2.5", "seedance-2.5-flash"],
    "generation_mode requests": ["midjourney-niji-7", "midjourney-v8.2"],
    "video_tokens": ["pixverse-video-c1", "pixverse-video-v6.0", "vidu-video-q4-preview"],
    "reference_video video_resolution video_tokens": ["seedance-2.0-fast-intl", "seedance-2.0-intl", "seedance-2.0-mini-intl", "seedance-2.5-intl"],
    "billable_seconds video_resolution with_audio": ["veo-3.1-fast-generate-preview", "veo-3.1-generate-preview"],
}
REQUIRED = {name: set(fields.split()) for fields, models in METERS.items() for name in models}


def audit(data, meta):
    fields = set(meta["usageSchema"])
    problems = []
    for name in meta["models"]:
        expr = data.get("billing_expr", {}).get(name)
        if name not in NATIVE or expr or data.get("billing_mode", {}).get(name) == "tiered_expr":
            used = set(re.findall(r'u\("([^"]+)"\)', expr or ""))
            if (not used or not used <= fields or name not in REQUIRED or
                    not REQUIRED[name] <= used or data.get("billing_mode", {}).get(name) != "tiered_expr"):
                problems.append(name)
        elif not any(isinstance(v, (int, float)) and math.isfinite(v) and v > 0
                     for v in (data.get(k, {}).get(name) for k in ("model_ratio", "model_price"))):
            problems.append(name)
    if problems:
        raise ValueError("Missing or incompatible pricing for " + ", ".join(problems))


def sync(session, root, expressions, apply=False):
    def api(method, **kwargs):
        response = session.request(method, root + PATH, timeout=30, allow_redirects=False, **kwargs)
        if response.status_code != 200 or not response.json().get("success"):
            raise RuntimeError(f"New API {method} failed ({response.status_code}). Check admin permissions and reload prices.")
        return response.json()["data"]

    entries = api("GET", params=[("model", n) for n in expressions])["entries"]
    by_name = {row["model_name"]: row for row in entries}
    changes = []
    for name, expr in expressions.items():
        row = by_name.get(name)
        if not row or not any(v["plugin_key"] == KEY and not v.get("stale") for v in row.get("plugin_variants", [])):
            raise ValueError("Install and enable the plugin for " + name)
        previous = row["configured"] or {}
        overrides = previous.get(OPTION, {})
        if overrides.get(KEY) != expr:
            print(name, overrides.get(KEY, "(inherited)"), "->", expr)
            changes.append({"model_name": name, "expected_version": row["version"],
                            "pricing": {**previous, OPTION: {**overrides, KEY: expr}}})
    if apply and changes:
        api("PATCH", json={"changes": changes})
    return len(changes)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plugin", default="plugin.js")
    parser.add_argument("--multiplier", type=float, default=1)
    parser.add_argument("--models", help="Comma-separated media model IDs")
    parser.add_argument("--server", help="New API HTTPS origin")
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--feed", help="Offline check of the data object only")
    args = parser.parse_args()
    if args.feed and (args.apply or args.server) or args.apply and not (args.server and args.models):
        parser.error("Offline checks cannot write. Applying requires --server and --models.")
    if not 1 <= args.multiplier <= 100:
        parser.error("Multiplier must be between 1 and 100")
    meta = json.JSONDecoder().raw_decode(Path(args.plugin).read_text().split("export const meta = ")[1])[0]
    if meta["key"] != KEY or meta["version"] != "2.1.0":
        parser.error("Use the matching v2.1.0 plugin.js")
    if args.feed:
        data = json.loads(Path(args.feed).read_text())
    else:
        response = requests.get("https://api.apimaster.ai/api/public/newapi-pricing",
                                params={"version": "2.1", "scope": "tasks", "multiplier": args.multiplier},
                                allow_redirects=False, timeout=30)
        response.raise_for_status()
        data = response.json()["data"]
    audit(data, meta)
    print("Pricing coverage checked for", len(meta["models"]), "models")
    if not args.models and not args.server:
        return
    selected = {}
    for name in (args.models or "").split(","):
        name = name.strip()
        if name not in meta["models"] or name not in data["billing_expr"]:
            parser.error("Select a declared media model with an expression: " + name)
        selected[name] = data["billing_expr"][name]
    if not args.server:
        print(json.dumps({KEY + "::" + n: e for n, e in selected.items()}))
        return
    origin = urlsplit(args.server)
    if origin.scheme != "https" or not origin.hostname or origin.username is not None or origin.path.strip("/") or origin.query or origin.fragment:
        parser.error("Expected an HTTPS origin without credentials")
    with requests.Session() as session:
        session.trust_env = False
        token = os.environ.get("NEW_API_ADMIN_TOKEN") or getpass.getpass("New API admin token: ")
        session.headers["Authorization"] = "Bearer " + token
        count = sync(session, args.server.rstrip("/"), selected, args.apply)
        print("Applied" if args.apply else "Preview only", count)


if __name__ == "__main__":
    main()
