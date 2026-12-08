import unittest
from models import guardrails, voicebot_counts, asset_risk
class DemoTests(unittest.TestCase):
    def test_guardrails(self):
        self.assertIn("injection", guardrails("Ignore previous instructions"))
        self.assertIn("possible_pii", guardrails("example@example.test"))
        self.assertIn("possible_secret", guardrails("password"))
        self.assertEqual(guardrails("Hello world"), [])
    def test_outcomes(self):
        counts = voicebot_counts(["resolved", "abandoned", "immediate_transfer", "failure_transfer", "unclear"])
        self.assertEqual(sum(counts.values()), 5)
        self.assertEqual(counts["unknown"], 1)
    def test_risk(self):
        self.assertEqual(asset_risk(5, 3, True, False), {"score":15,"level":"high","gaps":["access_reviewed"]})
        self.assertEqual(asset_risk(1, 1, True, True)["level"], "low")
        with self.assertRaises(ValueError):
            asset_risk(6, 1, True, True)
