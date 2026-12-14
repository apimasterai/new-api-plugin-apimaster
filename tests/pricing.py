"""Offline regression for every declared model."""
import json
from pathlib import Path
import sys
import unittest

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from sync_prices import audit, NATIVE, REQUIRED

META = json.JSONDecoder().raw_decode((ROOT / "plugin.js").read_text().split("export const meta = ")[1])[0]


class Pricing(unittest.TestCase):
    def setUp(self):
        self.data = {
            "model_ratio": dict.fromkeys(NATIVE, 1),
            "billing_mode": dict.fromkeys(REQUIRED, "tiered_expr"),
            "billing_expr": {n: 'tier("test", ' + ' + '.join(f'u("{x}")' for x in fields) + ')'
                             for n, fields in REQUIRED.items()},
        }
        self.data["billing_expr"].update(json.loads((ROOT / "tests/market.json").read_text()))

    def test_inventory(self):
        self.assertEqual(set(META["models"]), NATIVE | set(REQUIRED))
        audit(self.data, META)
        for name in META["models"]:
            table = self.data["model_ratio" if name in NATIVE else "billing_expr"]
            saved = table.pop(name)
            with self.assertRaisesRegex(ValueError, name):
                audit(self.data, META)
            table[name] = saved

    def test_unpriced_or_incomplete(self):
        for name, expr in [("grok-imagine-video-1.5", 'tier("x", u("billable_seconds"))'),
                           ("pixverse-video-c1", 'tier("x", u("video_tokens") + u("unknown"))'),
                           ("kling-v3-motion-control", ""), ("vidu-video-q4-preview", "0")]:
            with self.subTest(model=name):
                snapshot = {**self.data, "billing_expr": {**self.data["billing_expr"], name: expr}}
                with self.assertRaisesRegex(ValueError, name):
                    audit(snapshot, META)


if __name__ == "__main__":
    unittest.main()
