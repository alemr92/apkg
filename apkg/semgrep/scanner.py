"""Semgrep integration for architectural rules and anti-pattern detection."""
from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any


DEFAULT_RULES = """
rules:
  - id: controller-repository-direct-access
    pattern-either:
      - pattern: |
          @RestController
          class $CLASS {
            ...
            @Autowired
            $REPO $FIELD;
            ...
          }
      - pattern: |
          @RestController
          class $CLASS {
            ...
            private final $REPO $FIELD;
            ...
            public $CLASS(..., $REPO $FIELD, ...) {
              ...
            }
          }
    message: "Architecture Smell: Controllers should not access repositories directly. Call a Service instead."
    languages: [java]
    severity: WARNING

  - id: transactional-missing-on-write
    pattern: |
      class $SERVICE {
        ...
        public void save$NAME(...) {
          ...
          $REPO.save(...);
          ...
        }
      }
    pattern-not: |
      @Transactional
      class $SERVICE {
        ...
      }
    message: "Transactional boundary missing: State-modifying service methods should be transactional."
    languages: [java]
    severity: WARNING

  - id: sql-injection-concat
    pattern: |
      $CONN.createStatement().executeQuery(... + $VAR + ...)
    message: "Security Vulnerability: SQL statement created with string concatenation. Use prepared statements instead."
    languages: [java, python]
    severity: ERROR
"""


class SemgrepScanner:
    """Runs Semgrep static analysis using predefined architectural rules."""

    def __init__(self, project_path: Path):
        self.project_path = Path(project_path).resolve()
        self.executable = shutil.which("semgrep")
        self.last_error: str | None = None

    def is_available(self) -> bool:
        """Check if semgrep CLI is installed on the system."""
        return self.executable is not None

    def scan(self) -> list[dict[str, Any]]:
        """Run Semgrep scan and return normalized findings list."""
        self.last_error = None
        if not self.is_available():
            self.last_error = "Semgrep CLI is not installed; no Semgrep findings were collected."
            return []

        # Create temporary YAML file for the default ruleset
        with tempfile.NamedTemporaryFile(suffix=".yaml", mode="w", delete=False, encoding="utf-8") as f:
            f.write(DEFAULT_RULES)
            rules_path = Path(f.name)

        try:
            # Run semgrep CLI with JSON format output
            cmd = [
                str(self.executable),
                "--config",
                str(rules_path),
                "--json",
                str(self.project_path)
            ]
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                check=False,
                timeout=120,
            )

            if isinstance(result.returncode, int) and result.returncode not in (0, 1):
                detail = (result.stderr or result.stdout or "").strip()
                self.last_error = (
                    f"Semgrep exited with status {result.returncode}: {detail[:500]}"
                )
                return []

            if not result.stdout.strip():
                if result.stderr.strip():
                    self.last_error = result.stderr.strip()[:500]
                return []

            data = json.loads(result.stdout)
            findings = []

            for match in data.get("results", []):
                # Normalize finding structure
                filepath = match.get("path", "")
                # Make relative to project path if possible
                try:
                    rel_path = str(Path(filepath).relative_to(self.project_path))
                except ValueError:
                    rel_path = filepath

                findings.append({
                    "rule_id": match.get("check_id"),
                    "file": rel_path,
                    "line": match.get("start", {}).get("line", 1),
                    "col": match.get("start", {}).get("col", 1),
                    "message": match.get("extra", {}).get("message"),
                    "severity": match.get("extra", {}).get("severity", "WARNING"),
                    "code_snippet": match.get("extra", {}).get("lines", "").strip()
                })

            return findings

        except subprocess.TimeoutExpired:
            self.last_error = "Semgrep scan timed out after 120 seconds."
            return []
        except Exception as e:
            # Keep analysis running, but expose the failure to the caller
            # instead of reporting a misleading zero findings count.
            self.last_error = f"Semgrep scan failed: {e}"
            return []
        finally:
            # Cleanup rules temp file
            if rules_path.exists():
                rules_path.unlink()
