"""Educational, synthetic-data examples. Not production controls."""
import re
from collections import Counter
RULES = {
    "injection": r"ignore (previous|all)|system prompt|ignora.*instrucciones|prompt del sistema",
    "possible_pii": r"\b\d{3}-\d{2}-\d{4}\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}",
    "possible_secret": r"api[_ -]?key|password|contraseña|secret token",
}
def guardrails(text):
    return [key for key, rule in RULES.items() if re.search(rule, text, re.I)]
OUTCOMES = ("resolved", "abandoned", "immediate_transfer", "failure_transfer", "unknown")
def voicebot_counts(outcomes):
    counts = Counter(x if x in OUTCOMES else "unknown" for x in outcomes)
    return {key: counts[key] for key in OUTCOMES}
def asset_risk(impact, likelihood, owner, access_reviewed):
    if not all(isinstance(x, int) and not isinstance(x, bool) and 1 <= x <= 5 for x in (impact, likelihood)):
        raise ValueError("impact and likelihood must be integers from 1 to 5")
    score = impact * likelihood
    level = "high" if score >= 15 else "medium" if score >= 8 else "low"
    return {"score": score, "level": level, "gaps": [name for name, present in (("owner", owner), ("access_reviewed", access_reviewed)) if not present]}
