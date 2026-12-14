"""SonarQube API integration for code quality metrics."""
from __future__ import annotations

import urllib.request
import urllib.parse
import json
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class SonarScanner:
    host: str = "http://localhost:9000"
    token: str = ""
    project_key: str = ""

    def fetch_metrics(self) -> dict[str, Any]:
        """Fetch code quality metrics from SonarQube for the configured project."""
        if not self.token or not self.project_key:
            return self._empty_result("SonarQube not configured")

        # INT27-05: the host is operator-supplied; never contact it without
        # the SEC-05 outbound guard (HTTPS + public host). Loopback dev
        # hosts keep working only through the explicit allowlist env.
        from apkg.server.ssrf import validate_outbound_url

        if not validate_outbound_url(f"{self.host.rstrip('/')}/api/measures/component"):
            return self._empty_result("Sonar host refused by SSRF policy")

        try:
            metrics = (
                "bugs,vulnerabilities,code_smells,coverage,duplicated_lines_density,"
                "security_hotspots,security_rating,reliability_rating,sqale_rating,"
                "lines_of_code,complexity,cognitive_complexity,ncloc"
            )
            url = f"{self.host}/api/measures/component?component={self.project_key}&metricKeys={metrics}"
            req = urllib.request.Request(url)
            req.add_header("Authorization", f"Basic {self._b64auth()}")
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode())
                return self._parse_measures(data)
        except Exception as e:
            return self._empty_result(str(e))

    def _b64auth(self) -> str:
        import base64
        return base64.b64encode(f"{self.token}:".encode()).decode()

    def _parse_measures(self, data: dict) -> dict[str, Any]:
        measures = {}
        for m in data.get("component", {}).get("measures", []):
            measures[m["metric"]] = m.get("value")
        component = data.get("component", {})
        return {
            "project": component.get("key", self.project_key),
            "name": component.get("name", ""),
            "metrics": measures,
            "summary": {
                "bugs": int(measures.get("bugs", 0)),
                "vulnerabilities": int(measures.get("vulnerabilities", 0)),
                "code_smells": int(measures.get("code_smells", 0)),
                "coverage": float(measures.get("coverage", 0)),
                "duplication": float(measures.get("duplicated_lines_density", 0)),
                "security_hotspots": int(measures.get("security_hotspots", 0)),
                "lines_of_code": int(measures.get("ncloc", measures.get("lines_of_code", 0))),
                "complexity": int(measures.get("complexity", 0)),
                "cognitive_complexity": int(measures.get("cognitive_complexity", 0)),
            },
            "ratings": {
                "security": int(measures.get("security_rating", 0)),
                "reliability": int(measures.get("reliability_rating", 0)),
                "maintainability": int(measures.get("sqale_rating", 0)),
            },
        }

    def _empty_result(self, error: str) -> dict[str, Any]:
        return {"project": self.project_key, "name": "", "metrics": {}, "summary": {}, "ratings": {}, "error": error}
