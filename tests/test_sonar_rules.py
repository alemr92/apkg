from __future__ import annotations

from apkg.rules.sonar_rules import scan_source_text


def test_sonar_rules_detects_bugs_and_secrets():
    sample = """
public class Billing {
    private static final String API_KEY = "sk_live_123456789";
    public void run(String id) {
        try {
            String q = "SELECT * FROM users WHERE id = " + id;
            System.out.println(q);
        } catch (Exception e) {}
        // TODO: refactor
    }
}
"""
    findings = scan_source_text(sample, "src/Billing.java")
    rule_ids = {f.rule_id for f in findings}
    assert rule_ids == {
        "sonar:hardcoded-secret",
        "sonar:sql-concat",
        "sonar:system-out",
        "sonar:empty-catch",
        "sonar:todo-marker",
    }
