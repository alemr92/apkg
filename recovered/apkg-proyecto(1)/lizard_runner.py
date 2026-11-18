"""Lizard complexity analysis integration."""
from __future__ import annotations

import json
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True, slots=True)
class LizardRunner:
    languages: str = "java"

    def run(self, project_path: Path) -> dict[str, Any]:
        """Run Lizard on the project and return complexity metrics."""
        if not project_path.is_dir():
            return {"error": f"Path does not exist: {project_path}"}

        try:
            result = subprocess.run(
                ["lizard", f"--languages={self.languages}", "--xml", str(project_path)],
                capture_output=True, text=True, timeout=120,
            )
            if result.returncode != 0:
                return self._parse_output(result.stdout) or {"error": result.stderr.strip()}
            return self._parse_output(result.stdout)
        except FileNotFoundError:
            return {"error": "Lizard not installed. Run: pip install lizard"}
        except subprocess.TimeoutExpired:
            return {"error": "Lizard analysis timed out"}
        except Exception as e:
            return {"error": str(e)}

    def _parse_output(self, output: str) -> dict[str, Any]:
        """Parse Lizard text output into structured data."""
        lines = output.strip().split("\n")
        files = []
        totals = {}
        in_file_section = False

        for line in lines:
            if line.startswith("Total"):
                parts = line.split()
                if len(parts) >= 6:
                    totals = {
                        "nloc": int(parts[1]),
                        "ccn": int(parts[2]),
                        "token": int(parts[3]),
                        "function_count": int(parts[5]),
                    }
            elif " file analyzed" in line or "files analyzed" in line:
                continue
            elif any(c.isdigit() for c in line[:3]) and ":" in line:
                parts = line.split()
                if len(parts) >= 6:
                    files.append({
                        "file": parts[-1],
                        "nloc": int(parts[1]),
                        "ccn": int(parts[2]),
                        "token": int(parts[3]),
                        "function_count": int(parts[5]),
                    })

        files.sort(key=lambda f: f["ccn"], reverse=True)
        return {
            "totals": totals,
            "hot_files": files[:20],
            "total_files": len(files),
        }

    def run_json(self, project_path: Path) -> dict[str, Any]:
        """Run Lizard with JSON output for richer data."""
        if not project_path.is_dir():
            return {"error": f"Path does not exist: {project_path}"}
        try:
            result = subprocess.run(
                ["lizard", f"--languages={self.languages}", "--json", str(project_path)],
                capture_output=True, text=True, timeout=120,
            )
            if result.returncode != 0:
                return {"error": result.stderr.strip()}
            data = json.loads(result.stdout)
            functions = data.get("functions", [])
            functions.sort(key=lambda f: f.get("complexity", 0), reverse=True)
            return {
                "totals": data.get("totals", {}),
                "functions": functions[:50],
                "top_complex": functions[:10],
            }
        except FileNotFoundError:
            return {"error": "Lizard not installed. Run: pip install lizard"}
        except Exception as e:
            return {"error": str(e)}
