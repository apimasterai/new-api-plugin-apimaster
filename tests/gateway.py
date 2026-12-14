"""Run against upstream New API in an isolated TLS fixture network."""
import hashlib
import itertools
import json
import os
import secrets
import sqlite3
import ssl
import subprocess
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

import requests

ROOT = "http://127.0.0.1:18080"
KEY = "synthetic-upstream-key"
PLUGIN = "apimasterai_apimaster"
MODELS = ["gpt-6.2-sol", "gpt-image-2", "seedance-2.5", "kling-v4", "claude-opus-5-5",
          "gemini-3.1-pro-preview", "gemini-3.1-flash-image-preview", "MiniMax-H3", "grok-imagine-video-1.5", "vidu-video-q4-preview", "wan3.0-video"]
calls = []
MODELS += ["kling-v3-motion-control","pixverse-video-c1","pixverse-video-v6.0","happywan", "gemini-nano-banana-3", "seedance-2.5-flash", "kling-image-4.0", "bge-m3"]
ORIGIN = os.environ.get("TEST_ORIGIN", "https://apimaster.ai")
ids = itertools.count()
tasks = {}
image = {"data": [{"url": ORIGIN + "/results/image.png?signature=PRIVATE", "b64_json": "iVBORw0KGgo="}]}


class Upstream(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def serve(self):
        path = urlsplit(self.path).path
        if path == "/api/public/newapi-pricing":
            assert urlsplit(self.path).query == "version=2.1&multiplier=1.2"
            assert not self.headers.get("Authorization")
            expr = json.loads((Path(os.environ["PLUGIN_ROOT"]) / "tests/market.json").read_text())["happywan"]
            self.send_response(200)
            self.send_header("Content-Type","application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success":True,"data":{"model_ratio":{"bge-m3":0.012},"billing_mode":{"happywan":"tiered_expr"},"billing_expr":{"happywan":expr}}}).encode())
            return
        if path == "/results/clip.mp4":
            assert not self.headers.get("Authorization")
            self.send_response(200)
            self.send_header("Content-Type","video/mp4")
            self.end_headers()
            self.wfile.write(b"white label video")
            return
        if path == "/results/image.png":
            assert not self.headers.get("Authorization")
            assert urlsplit(self.path).query == "signature=PRIVATE"
            self.send_response(200)
            self.send_header("Content-Type", "image/png")
            self.end_headers()
            self.wfile.write(b"fixture image")
            return
        if self.headers.get("Authorization") != "Bearer " + KEY:
            self.send_error(401)
            return
        expected_host = "api.apimaster.ai" if ORIGIN == "https://apimaster.ai" and path.startswith("/v1beta/") else urlsplit(ORIGIN).hostname
        if self.headers.get("Host") != expected_host:
            self.send_error(421)
            return
        raw = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        body = json.loads(raw) if raw and "application/json" in self.headers.get("Content-Type", "") else {}
        calls.append((self.command, path, body, raw, self.headers.get("Idempotency-Key")))
        # Mirror the real gateway: generic video routes reject unverified models
        # carrying Idempotency-Key. Supported model and review fixtures must keep
        # their downstream task-scoped headers.
        if self.command == "POST" and path in ("/v1/videos", "/v1/videos/generations", "/v1/video/generations"):
            supported = body.get("model") in ("seedance-2.5-flash", "seedance-2.0", "seedance-2.0-fast", "seedance-2.0-mini", "seedance-2.5", "vidu-video-q4-preview", "kling-v4", "kling-v4-flash", "magi-2", "pixverse-video-v6.0", "pixverse-video-c1")
            key_header = self.headers.get("Idempotency-Key")
            if (supported and not (key_header or "").startswith("newapi-task_")) or (not supported and key_header):
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"error": {"code": "idempotency_not_supported" if not supported else "fixture_key_required"}}).encode())
                return
        if self.command == "POST" and path == "/v1/seedance2/private-avatar/assets" and not (self.headers.get("Idempotency-Key") or "").startswith("newapi-task_"):
            self.send_error(400, "fixture review key required")
            return
        if body.get("prompt") == "reject" or body.get("messages", [{}])[0].get("content") == "reject":
            self.send_response(400)
            self.send_header("Content-Type","application/json")
            self.end_headers()
            if self.headers.get("X-Task-Privacy") == "neutral-v2":
                self.wfile.write(b'{"error":{"message":"Generation failed"}}')
                return
            self.wfile.write(b'{"error":{"message":"APIMaster balance $5.25 https://example.test/secret?signature=PRIVATE"}}')
            return
        if path == "/v1/models":
            result = {"object": "list", "data": [{"id": name, "object": "model"} for name in MODELS]}
        elif path == "/v1beta/models/gemini-3.1-pro-preview:streamGenerateContent":
            assert urlsplit(self.path).query == "alt=sse"
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.end_headers()
            chunk = {"candidates": [{"content": {"role": "model", "parts": [{"text": "OK"}]}, "finishReason": "STOP"}], "usageMetadata": {"totalTokenCount": 2}}
            self.wfile.write(("data: " + json.dumps(chunk) + "\n\n").encode())
            return
        elif path == "/v1beta/models/gemini-3.1-pro-preview:generateContent":
            result = {"candidates": [{"content": {"role": "model", "parts": [{"text": "OK"}]}, "finishReason": "STOP"}], "usageMetadata": {"totalTokenCount": 2}}
        elif path == "/v1beta/models/gemini-nano-banana-3:generateContent":
            result = {"candidates":[{"content":{"role":"model","parts":[{"inlineData":{"mimeType":"image/png","data":"iVBORw0KGgo="}}]},"finishReason":"STOP"}],"usageMetadata":{"promptTokenCount":2,"candidatesTokenCount":3,"totalTokenCount":5}}
        elif path == "/v1/responses":
            result = {"id":"resp_external_fixture","object":"response","status":"completed","model":body["model"],"output":[],"usage":{"input_tokens":2,"output_tokens":1,"total_tokens":3}}
        elif path == "/v1/embeddings":
            result = {"object":"list","model":"bge-m3","data":[{"index":i,"object":"embedding","embedding":[0.1]*1024} for i in range(len(body["input"]))],"usage":{"prompt_tokens":2,"total_tokens":2}}
        elif path == "/v1/chat/completions":
            result = {"object": "chat.completion", "id": "chat_test", "model": MODELS[0], "choices": [{"index": 0, "message": {"role": "assistant", "content": "OK"}, "finish_reason": "stop"}], "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2}}
        elif path == "/v1/messages":
            result = {"id": "msg_fixture", "type": "message", "role": "assistant", "model": "claude-opus-5-5",
                      "content": [{"type": "text", "text": "OK"}], "stop_reason": "end_turn", "usage": {"input_tokens": 1, "output_tokens": 1}}
        elif path in ("/v1/images/generations", "/v1/images/edits"):
            result = image
        elif path.endswith("/content"):
            raw = b"fixture video"
            self.send_response(200)
            self.send_header("Content-Type", "video/mp4")
            self.end_headers()
            self.wfile.write(raw)
            return
        elif self.command == "POST":
            upstream_id = "task_upstream_" + str(next(ids))
            if path == "/v1/seedance2/private-avatar/assets":
                upstream_id = "asset_" + upstream_id
                tasks[upstream_id] = {"data": {"id": upstream_id, "status": "completed", "result": {"usable_assets": [{"asset_id": "asset_private_upstream", "asset_type": "Image", "status": "Active"}]}}}
                result = {"code": 200, "data": {"id": upstream_id, "status": "processing"}}
            elif path.startswith("/v1/wand/pixverse/"):
                tasks[upstream_id] = {"ErrCode":0,"Resp":{"video_id":upstream_id,"status":1,"url":ORIGIN+"/results/clip.mp4?signature=PRIVATE"},"tokenhub_usage":{"total_tokens":75000 if body["model"].endswith("6.0") else 125000}}
                result = {"ErrCode":0,"Resp":{"video_id":upstream_id}}
            elif path.startswith("/v1/wand/vidu/"):
                tasks[upstream_id] = {"task_id":upstream_id,"state":"success","tokenhub_usage":{"total_tokens":100000},"creations":[{"url":"https://media.example/video.mp4"}]}
                result = {"task_id":upstream_id,"state":"created"}
            elif path.startswith("/v1/kling/kling-image-4.0/"):
                tasks[upstream_id] = {"task_id":upstream_id,"status":"completed","outputs":[{"type":"image","url":"https://media.example/result.png"}]}
                result = {"task_id":upstream_id,"status":"submitted"}
            elif path.startswith("/v1/images/"):
                data = {"task_id": upstream_id, "status": "succeeded",
                        "billing": {"resolution": "4K" if body.get("prompt") == "upgrade" else "1K"},
                        "result": {"images": [{"url": ORIGIN + "/results/image.png?signature=PRIVATE"}]}}
                if body.get("prompt") == "failure":
                    data.update(status="failed", error={"message": "APIMaster balance $23.45 https://example.test/secret?signature=PRIVATE"})
                tasks[upstream_id] = {"data": data}
                result = {"code": 200, "data": [{"task_id": upstream_id, "status": "submitted"}]}
            else:
                tasks[upstream_id] = {"id": upstream_id, "status": "completed", "billing": {"billable_seconds": 5}}
                if body.get("model") in ["kling-v3-motion-control","grok-imagine-video-1.5"]:
                    tasks[upstream_id].update(duration=12,video_meter={"billable_seconds":3 if body["model"].startswith("kling") else 6})
                if body.get("model") == "vidu-video-q4-preview":
                    tasks[upstream_id].update(tokenhub_usage={"total_tokens":100000})
                if body.get("model") == "happywan":
                    tasks[upstream_id].update(billing={"resolution":"720P"},video_meter={"billable_seconds":7,"input_video_seconds":2,"output_video_seconds":5})
                result = {"code": 200, "data": [{"task_id": upstream_id, "status": "submitted"}]}
        elif path.rsplit("/", 1)[-1] in tasks:
            result = tasks[path.rsplit("/", 1)[-1]]
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(result).encode())

    do_GET = serve
    do_POST = serve


def manage(session, method, path, **kwargs):
    response = session.request(method, ROOT + path, timeout=15, **kwargs)
    result = response.json()
    assert result.get("success"), (path, response.status_code, result.get("message"))
    return result.get("data")


def login(username, password):
    session = requests.Session()
    result = manage(session, "POST", "/api/user/login", json={"username": username, "password": password})
    session.headers["Authorization"] = "Bearer " + result["access_token"]
    return session


def token_for(account):
    manage(account, "POST", "/api/token/", json={"name": "Integration test", "expired_time": -1, "unlimited_quota": True, "group": "default"})
    token_id = manage(account, "GET", "/api/token/")["items"][0]["id"]
    key = manage(account, "POST", f"/api/token/{token_id}/key")["key"]
    return {"Authorization": "Bearer " + key}


def call(headers, method, path, expected=200, **kwargs):
    response = requests.request(method, ROOT + path, headers=headers, timeout=22, **kwargs)
    if expected is not None:
        assert response.status_code == expected, (method, path, response.status_code, response.text[:300])
    return response


def poll(headers, path, status):
    for _ in range(45):
        result = call(headers, "GET", path).json()
        item = result.get("data", result)
        if item.get("status") == status:
            return item
        time.sleep(1)
    raise AssertionError((path, result))


tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
tls.load_cert_chain("tls.crt", "tls.key")
server = ThreadingHTTPServer(("93.184.216.34", 443), Upstream)
server.socket = tls.wrap_socket(server.socket, server_side=True)
threading.Thread(target=server.serve_forever, daemon=True).start()
with open("runtime.log", "wb") as log:
    app = subprocess.Popen([os.environ["NEW_API"], "--port", "18080", "--log-dir", "logs"], stdout=log, stderr=log)
    try:
        boot = requests.Session()
        for _ in range(100):
            try:
                manage(boot, "GET", "/api/setup")
                break
            except requests.ConnectionError:
                if app.poll() is not None:
                    raise RuntimeError("New API exited")
                time.sleep(.1)
        password = "Test-Only-" + secrets.token_hex(16)
        manage(boot, "POST", "/api/setup", json={"username": "pluginroot", "password": password, "confirmPassword": password})
        admin = login("pluginroot", password)
        # Host CPU load is shared with processes outside this fixture's network namespace.
        manage(admin, "PUT", "/api/option/", json={"key": "performance_setting.monitor_cpu_threshold", "value": "100"})
        source = (Path(os.environ["PLUGIN_ROOT"]) / "plugin.js").read_text()
        installed = manage(admin, "POST", "/api/plugin/task", json={"source": source, "sourceSha256": hashlib.sha256(source.encode()).hexdigest()})
        assert installed["meta"]["key"] == PLUGIN
        snapshot = Path("task-prices.json")
        if snapshot.exists():
            MODELS = installed["meta"]["models"]
        for key in ("ModelRatio", "ModelPrice"):
            manage(admin, "PUT", "/api/option/", json={"key": key, "value": json.dumps({model: 1 for model in MODELS})})
        manage(admin, "PUT", "/api/option/", json={"key": "TaskPublicAddress", "value": "https://gateway.example"})
        expressions = json.loads((Path(os.environ["PLUGIN_ROOT"]) / "tests/market.json").read_text())
        preview = admin.post(ROOT+"/api/ratio_sync/fetch",json={"upstreams":[{"name":"Market","base_url":"https://api.apimaster.ai","endpoint":"/api/public/newapi-pricing?version=2.1&multiplier=1.2"}]},timeout=15)
        assert "happywan" in preview.text and "billable_seconds" in preview.text and "0.012" in preview.text, preview.text[:350]
        print("PASS native pricing preview",flush=True)
        overrides = {model:expressions.pop(model) for model in list(expressions) if model!="happywan"}

        for key, values in [("billing_expr", expressions), ("billing_mode", {model: "tiered_expr" for model in expressions})]:
            manage(admin,"PUT","/api/option/",json={"key":"billing_setting."+key,"value":json.dumps(values)})
        channel = {"type": 61, "name": "APIMaster test", "status": 1, "group": "default", "models": ",".join(MODELS),
                   "key": KEY, "base_url": ORIGIN, "setting": json.dumps({"task_plugin_key": PLUGIN})}
        manage(admin, "POST", "/api/channel/", json={"mode": "single", "channel": channel})
        import sys
        sys.dont_write_bytecode = True
        sys.path.insert(0,str(Path(os.environ["PLUGIN_ROOT"])/"tools"))
        from sync_prices import sync, audit, REQUIRED
        if snapshot.exists():
            prices = json.loads(snapshot.read_text())
            audit(prices, installed["meta"])
            selected = {n: prices["billing_expr"][n] for n in REQUIRED}
            assert sync(admin, ROOT, selected, True) == len(selected)
            assert sync(admin, ROOT, selected) == 0
            rows = manage(admin, "GET", "/api/option/model_pricing", params=[("model", n) for n in MODELS])["entries"]
            assert set(MODELS) <= {r["model_name"] for r in rows}
            for row in rows:
                if row["model_name"] in MODELS:
                    assert row["configured"]["ModelPrice"] == 1
                if row["model_name"] == "happywan":
                    assert row["configured"]["billing_setting.billing_expr"] == expressions["happywan"]
            print("PASS snapshot, plugin overrides and preserved model pricing", len(selected), flush=True)
            raise SystemExit(0)
        assert sync(admin, ROOT, overrides) == len(overrides)
        assert sync(admin, ROOT, overrides, True) == len(overrides)
        assert sync(admin, ROOT, overrides) == 0
        channel_id = manage(admin, "GET", "/api/channel/")["items"][0]["id"]
        assert set(manage(admin, "GET", f"/api/channel/fetch_models/{channel_id}")) == set(MODELS)
        owner = token_for(admin)
        manage(admin, "POST", "/api/user/", json={"username": "pluginother", "password": password, "display_name": "Other", "role": 1, "group": "default"})
        other = token_for(login("pluginother", password))
        print("PASS install, activation, discovery and tenant setup", flush=True)

        err = call(owner,"POST","/v1/chat/completions",expected=None,json={"model":MODELS[0],"messages":[{"role":"user","content":"reject"}]})
        assert not err.ok and "PRIVATE" not in err.text and "5.25" not in err.text
        chat = call(owner, "POST", "/v1/chat/completions", json={"model": MODELS[0], "messages": [{"role": "user", "content": "OK"}]}).json()
        assert chat["choices"][0]["message"]["content"] == "OK"
        claude = call(owner, "POST", "/v1/messages", json={"model": "claude-opus-5-5", "max_tokens": 32, "messages": [{"role": "user", "content": "OK"}]}).json()
        assert claude["content"][0]["text"] == "OK"
        gemini = call(owner, "POST", "/v1beta/models/gemini-3.1-pro-preview:generateContent", json={"contents": [{"role": "user", "parts": [{"text": "OK"}]}]}).json()
        assert gemini["candidates"][0]["content"]["parts"][0]["text"] == "OK"
        assert calls[-1][1] == "/v1beta/models/gemini-3.1-pro-preview:generateContent"
        streamed = call(owner, "POST", "/v1beta/models/gemini-3.1-pro-preview:streamGenerateContent?alt=sse",
                        json={"contents": [{"parts": [{"text": "OK"}]}]})
        events = [json.loads(line[5:]) for line in streamed.iter_lines() if line.startswith(b"data:") and line[5:].strip() != b"[DONE]"]
        assert any(e.get("candidates") for e in events) and any(e.get("usageMetadata") for e in events)
        print("PASS OpenAI Chat, Anthropic Messages and Google generateContent", flush=True)
        img = call({"x-goog-api-key": owner["Authorization"].removeprefix("Bearer ")}, "POST", "/v1beta/models/gemini-nano-banana-3:generateContent", json={"contents":[{"parts":[{"text":"Blue cup"}]}],"generationConfig":{"responseModalities":["IMAGE"]}}).json()
        assert img["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
        embedding = call(owner,"POST","/v1/embeddings",json={"model":"bge-m3","input":["a","b"],"encoding_format":"float"}).json()
        assert [len(row["embedding"]) for row in embedding["data"]] == [1024,1024]
        stored = call(owner,"POST","/v1/responses",json={"model":MODELS[0],"input":"hello","store":True}).json()
        assert stored["id"] == "resp_external_fixture"
        assert call(owner,"GET","/v1/responses/"+stored["id"],expected=None).status_code==404
        print("PASS official Gemini image path, embeddings batch and reproduced Responses retrieval limitation",flush=True)
        request = {"model": "gpt-image-2", "prompt": "paper kite"}
        for format_name, field in (("url", "url"), ("b64_json", "b64_json")):
            result = call(owner, "POST", "/v1/images/generations", json={**request, "response_format": format_name}).json()
            assert result["data"] == [{"b64_json": "iVBORw0KGgo="}]
            assert calls[-1][2]["response_format"] == "b64_json"
        result = call(owner, "POST", "/v1/images/edits", data=request, files={"image": ("fixture.png", b"fixture image", "image/png")}).json()
        assert result["data"] == [{"b64_json": "iVBORw0KGgo="}] and b"fixture image" in calls[-1][3]
        def async_job(prompt, resolution):
            return call(owner, "POST", "/v1/images/generations/async", json={
                "prompt": prompt, "resolution": resolution, "model": "gemini-nano-banana-3"}).json()
        reference = call(owner,"POST","/v1/videos",json={"model":"happywan","duration":5,"resolution":"480P","prompt":"test","reference_videos":["https://media.example/ref.mp4"]}).json()["id"]
        charges21 = {}
        for model,expected in [("pixverse-video-v6.0",79200),("pixverse-video-c1",132000)]:
            pix = call(owner,"POST","/v1/wand/pixverse/text-to-video",json={"model":model,"prompt":"wind","quality":"720p","duration":5}).json()
            charges21[pix["Resp"]["video_id"]] = expected
        native_vidu = call(owner,"POST","/v1/wand/vidu/image-to-video",json={"model":"vidu-video-q4-preview","images":["https://media.example/in.png"],"duration":4,"resolution":"720p"}).json()
        charges21[native_vidu["task_id"]] = 105600
        for model,options,expected in [
            ("kling-v3-motion-control",{"mode":"pro","character_orientation":"video","image_url":"https://media.example/i.jpg","video_url":"https://media.example/v.mp4","duration":9},246816),
            ("kling-v3-motion-control",{"mode":"std","character_orientation":"image","image_url":"https://media.example/i.jpg","video_url":"https://media.example/v.mp4","duration":5},185184),
            ("grok-imagine-video-1.5",{"duration":4,"resolution":"720p"},432000)]:
            created=call(owner,"POST","/v1/videos",json={"model":model,"prompt":"wind",**options}).json()
            charges21[created["id"]]=expected
        submitted = async_job("paper kite", "1K")
        upgraded = async_job("upgrade", "2K")["data"][0]["task_id"]
        failure = async_job("failure", "1K")["data"][0]["task_id"]
        task = submitted["data"][0]["task_id"]
        assert "upstream" not in task
        status_path = f"/v1/tasks/{task}"
        canonical = poll(owner, status_path, "SUCCESS")
        assert canonical["task_id"] == task and "PRIVATE" not in json.dumps(canonical)
        image_path = f"/v1/images/tasks/{task}"
        images = poll(owner, image_path, "completed")["result"]["images"]
        url = urlsplit(images[0]["url"])
        assert url.hostname == "gateway.example" and "PRIVATE" not in url.query
        assert url.path == f"/v1/tasks/{task}/artifacts/image-0/content"
        assert requests.get(ROOT + url.path + "?" + url.query, timeout=8).content == b"fixture image"
        assert not requests.get(ROOT + url.path, timeout=8).ok
        assert poll(owner, f"/v1/tasks/{upgraded}", "SUCCESS")
        failed = poll(owner, f"/v1/tasks/{failure}", "FAILURE")
        assert failed["fail_reason"] == "Generation failed", failed["fail_reason"]
        assert poll(owner, f"/v1/images/tasks/{failure}", "failed")["error"]["message"] == "Generation failed"
        with sqlite3.connect("runtime.db") as db:
            charges = [db.execute("select quota from tasks where task_id=?", (tid,)).fetchone()[0] for tid in (task, upgraded)]
            video_charge = db.execute("select quota from tasks where task_id=?", (reference,)).fetchone()[0]
            for tid,expected in charges21.items():
                actual = db.execute("select quota,status from tasks where task_id=?", (tid,)).fetchone()
                assert actual == (expected,"SUCCESS"), (tid,actual,expected)
        result21 = call(owner,"GET","/v1/wand/pixverse/tasks/"+next(iter(charges21))).json()
        signed = urlsplit(result21["Resp"]["url"])
        assert signed.hostname=="gateway.example" and "PRIVATE" not in json.dumps(result21)
        assert requests.get(ROOT+signed.path+"?"+signed.query,timeout=8).content==b"white label video"
        print("PASS five models, two Kling modes, measured tokens, 1.2 markup and signed PixVerse playback",flush=True)
        assert video_charge == 240000, video_charge
        assert charges == [10000, 40000], charges
        print("PASS HappyWan 5s output + 2s input at separate rates, signed gateway image, neutral failure, 1K and 2K-to-4K settlement", flush=True)
        cases = [("/v1/images/generations/async", "gemini-nano-banana-3")]
        cases.append(("/v1/images/generations", "gpt-image-2"))
        for path, model in cases:
            rejected = call(owner, "POST", path, expected=None, json={"model": model, "prompt": "reject"})
            assert not rejected.ok and all(word not in rejected.text for word in ("APIMaster", "5.25", "PRIVATE"))
        assert urlsplit(poll(owner, f"/apimaster/tasks/{task}", "completed")["result"]["images"][0]["url"]).path == url.path
        for path in (status_path, image_path):
            assert not call(other, "GET", path, expected=None).ok
        native_image = call(owner, "POST", "/apimaster/gemini/v1beta/models/gemini-3.1-flash-image-preview:generateContent",
                            json={"contents": [{"parts": [{"text": "kite"}]}],
                                  "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"imageSize": "2K", "aspectRatio": "1:1"}}}).json()
        parts = native_image["candidates"][0]["content"]["parts"]
        assert parts[0]["inlineData"]["mimeType"] == "image/png"
        assert any(c[2].get("resolution") == "2K" for c in calls)
        print("PASS image URL suppression, base64, multipart, async query and Gemini native images", flush=True)

        params = {"model": "seedance-2.5", "prompt": "paper kite", "duration": 5}
        video = call(owner, "POST", "/v1/videos", json=params).json()
        task = video["id"]
        assert poll(owner, f"/v1/videos/{task}", "completed")["id"] == task
        assert call(owner, "GET", f"/v1/videos/{task}/content").content == b"fixture video"
        assert not call(other, "GET", f"/v1/videos/{task}", expected=None).ok
        print("PASS video submission, polling, content and ownership", flush=True)
        vendors = (
            ("/api/v3/contents/generations/tasks", {"model":"doubao-seedance-2-5-flash-261115","content":[{"type":"text","text":"Birds"}]}, ("id",), "/v1/videos/generations", "/api/v3/contents/generations/tasks/{}", ("status",), "succeeded"),
            ("/ent/v2/img2video", {"model":"viduq4-preview","images":["https://media.example/input.png"]}, ("task_id",), "/v1/wand/vidu/image-to-video", "/ent/v2/tasks/{}/creations", ("state",), "success"),
            ("/ent/v2/reference2video", {"model":"viduq4-preview","prompt":"Move","subjects":[{"name":"bird","images":["https://media.example/input.png"]}]}, ("task_id",), "/v1/wand/vidu/reference-to-video", "/ent/v2/tasks/{}/creations", ("state",), "success"),
            ("/v1/kling/kling-image-4.0/image-generation", {"prompt":"poster"}, ("task_id",), "/v1/kling/kling-image-4.0/image-generation", "/v1/kling/kling-image-4.0/tasks/{}", ("status",), "completed"),
            ("/v1/kling/kling-image-4.0/long-image-generation", {"contents":[{"type":"prompt","text":"poster"}],"settings":{"skill":"webpage"}}, ("task_id",), "/v1/kling/kling-image-4.0/long-image-generation", "/v1/kling/kling-image-4.0/tasks/{}", ("status",), "completed"),
            ("/apimaster/ark/contents/generations/tasks", {"model": "doubao-seedance-2-5-260628", "content": [{"type": "text", "text": "Birds"}]}, ("id",), "/v1/videos/generations", "/apimaster/ark/contents/generations/tasks/{}", ("status",), "succeeded"),
            ("/apimaster/minimax/v2/video_generation", {"model": "MiniMax-H3", "content": [{"type": "text", "text": "Birds"}]}, ("task_id",), "/v1/video/generations", "/apimaster/minimax/v2/query/video_generation/{}", ("task", "status"), "succeeded"),
            ("/apimaster/xai/v1/videos/generations", {"model": "grok-imagine-video-1.5", "prompt": "Birds"}, ("request_id",), "/v1/videos/generations", "/apimaster/xai/v1/videos/{}", ("status",), "done"),
            ("/apimaster/vidu/ent/v2/text2video", {"model": "viduq4", "prompt": "Birds"}, ("task_id",), "/v1/videos/generations", "/apimaster/vidu/ent/v2/tasks/{}/creations", ("state",), "success"),
            ("/apimaster/kling/v1/videos/text2video", {"model_name": "kling-v4", "prompt": "Birds"}, ("data", "task_id"), "/kling/v1/videos/text2video", "/apimaster/kling/v1/videos/text2video/{}", ("data", "task_status"), "succeed"),
            ("/apimaster/wan/api/v1/services/aigc/video-generation/video-synthesis", {"model": "wan3.0-video", "input": {"prompt": "Birds"}}, ("output", "task_id"), "/v1/videos/generations", "/apimaster/wan/api/v1/tasks/{}", ("output", "task_status"), "SUCCEEDED"),
        )
        # Exercise SDK paths and the 1.2 aliases on the same gateway.
        aliases = {"ark": "/api/v3", "minimax": "", "xai": "/grok", "vidu": "", "kling": "", "wan": ""}
        for row in vendors:
            if row[0].startswith("/apimaster/"):
                family = row[0].split("/")[2]
                prefix = "/apimaster/" + family
                vendors += (tuple(v.replace(prefix, aliases[family]) if isinstance(v, str) else v for v in row),)
        def get_path(data, path):
            for key in path:
                data = data[key]
            return data

        pending = []
        for submit_path, payload, field, target, query_path, status_field, terminal in vendors:
            response = call(owner, "POST", submit_path, json=payload).json()
            task = get_path(response, field)
            assert task.startswith("task_") and calls[-1][1] == target
            pending.append((query_path.format(task), status_field, terminal))
        for _ in range(45):
            pending = [(path, field, end) for path, field, end in pending
                       if get_path(call(owner, "GET", path).json(), field) != end]
            if not pending:
                break
            time.sleep(1)
        assert not pending, pending
        print("PASS Ark, MiniMax, xAI, Vidu, Kling and Wan native video submissions and status", flush=True)

        review = call(owner, "POST", "/v1/seedance2/private-avatar/assets",
                      json={"model": "seedance-2.5", "assets": [{"url": "https://public.example/image.png"}]}).json()
        review_id = review["data"]["id"]
        review_path = f"/v1/seedance2/private-avatar/assets/{review_id}"
        asset = poll(owner, review_path, "completed")["result"]["usable_assets"][0]["asset_url"]
        assert poll(owner, f"/apimaster/assets/reviews/{review_id}", "completed")["result"]["usable_assets"][0]["asset_url"] == asset
        assert "private_upstream" not in asset
        assert not call(other, "GET", review_path, expected=None).ok
        before = len(calls)
        assert not call(other, "POST", "/v1/videos/generations", expected=None, json={**params, "image_urls": [asset]}).ok
        assert not call(owner, "POST", "/v1/videos/generations", expected=None, json={**params, "callback_url": "https://public.example"}).ok
        assert not any(c[0] == "POST" for c in calls[before:])
        call(owner, "POST", "/v1/videos/generations", json={**params, "image_urls": [asset]})
        assert any(c[2].get("image_urls") == ["asset://asset_private_upstream"] for c in calls[before:])
        print("PASS asset review, tenant isolation, outbound control and owner-approved use", flush=True)
    finally:
        app.terminate()
        app.wait(timeout=12)
