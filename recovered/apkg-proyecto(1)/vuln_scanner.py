"""Vulnerability scanning using OSV Scanner."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path
from typing import Any
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class VulnScanner:
    """Scan for known vulnerabilities using Trivy or OSV-Scanner."""

    def scan_trivy(self, project_path: Path) -> dict[str, Any]:
        """Run Trivy filesystem scan."""
        if not project_path.is_dir():
            return {"error": f"Path does not exist: {project_path}"}
        try:
            result = subprocess.run(
                ["trivy", "fs", "--format", "json", str(project_path)],
                capture_output=True, text=True, timeout=180,
            )
            if result.returncode not in (0, 1):  # trivy exits 1 if vulns found
                return {"error": result.stderr.strip()}
            return self._parse_trivy(result.stdout)
        except FileNotFoundError:
            return {"error": "Trivy not installed. See: https://trivy.dev"}
        except subprocess.TimeoutExpired:
            return {"error": "Trivy scan timed out"}
        except Exception as e:
            return {"error": str(e)}

    def _parse_trivy(self, output: str) -> dict[str, Any]:
        try:
            data = json.loads(output)
        except json.JSONDecodeError:
            return {"error": "Failed to parse Trivy output"}

        results = data.get("results", [])
        all_vulns = []
        severity_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "UNKNOWN": 0}

        for result in results:
            target = result.get("target", "")
            for vuln in result.get("vulnerabilities", []):
                severity = vuln.get("Severity", "UNKNOWN").upper()
                if severity in severity_counts:
                    severity_counts[severity] += 1
                all_vulns.append({
                    "id": vuln.get("VulnerabilityID", ""),
                    "pkg": vuln.get("PkgName", ""),
                    "severity": severity,
                    "installed": vuln.get("InstalledVersion", ""),
                    "fixed": vuln.get("FixedVersion", ""),
                    "title": vuln.get("Title", ""),
                    "description": vuln.get("Description", ""),
                    "published": vuln.get("PublishedDate", ""),
                    "cvss": vuln.get("CVSSScore", {}),
                    "target": target,
                })

        all_vulns.sort(key=lambda v: {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "UNKNOWN": 4}.get(v["severity"], 5))

        return {
            "total_vulnerabilities": len(all_vulns),
            "severity_summary": severity_counts,
            "vulnerabilities": all_vulns[:100],
            "scan_type": "trivy",
            "risk_score": self._risk_score(severity_counts),
        }

    def scan_osv(self, project_path: Path) -> dict[str, Any]:
        """Run OSV-Scanner."""
        if not project_path.is_dir():
            return {"error": f"Path does not exist: {project_path}"}
        try:
            result = subprocess.run(
                ["osv-scanner", "--format", "json", "--recursive", str(project_path)],
                capture_output=True, text=True, timeout=180,
            )
            if result.returncode not in (0, 1):
                return {"error": result.stderr.strip()}
            return self._parse_osv(result.stdout)
        except FileNotFoundError:
            return {"error": "OSV-Scanner not installed. Run: go install github.com/google/osv-scanner/cmd/osv-scanner@v1"}
        except subprocess.TimeoutExpired:
            return {"error": "OSV scan timed out"}
        except Exception as e:
            return {"error": str(e)}

    def _parse_osv(self, output: str) -> dict[str, Any]:
        try:
            data = json.loads(output)
        except json.JSONDecodeError:
            return {"error": "Failed to parse OSV output"}

        results = data.get("results", [])
        all_vulns = []
        severity_counts = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0, "UNKNOWN": 0}

        for result in results:
            for pkg in result.get("packages", []):
                for vuln in pkg.get("vulnerabilities", []):
                    severity = vuln.get("severity", "UNKNOWN").upper()
                    if severity in severity_counts:
                        severity_counts[severity] += 1
                    all_vulns.append({
                        "id": vuln.get("id", ""),
                        "pkg": pkg.get("package", {}).get("name", ""),
                        "severity": severity,
                        "title": vuln.get("summary", ""),
                        "description": vuln.get("details", ""),
                        "aliases": vuln.get("aliases", []),
                    })

        all_vulns.sort(key=lambda v: {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3, "UNKNOWN": 4}.get(v["severity"], 5))

        return {
            "total_vulnerabilities": len(all_vulns),
            "severity_summary": severity_counts,
            "vulnerabilities": all_vulns[:100],
            "scan_type": "osv",
            "risk_score": self._risk_score(severity_counts),
        }

    @staticmethod
    def _risk_score(counts: dict[str, int]) -> int:
        return min(100, counts.get("CRITICAL", 0) * 10 + counts.get("HIGH", 0) * 5 + counts.get("MEDIUM", 0) * 2)

    def scan(self, project_path: Path) -> dict[str, Any]:
        """Auto-detect: try Trivy first, fall back to OSV."""
        result = self.scan_trivy(project_path)
        if "error" not in result:
            return result
        return self.scan_osv(project_path)
