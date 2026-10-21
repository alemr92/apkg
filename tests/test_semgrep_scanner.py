"""Unit tests for SemgrepScanner and pipeline integration."""
from __future__ import annotations

import tempfile
from pathlib import Path
from unittest.mock import MagicMock, patch

from apkg.semgrep.scanner import SemgrepScanner
from apkg.pipeline.pipeline import Pipeline
from apkg.enrichment.enricher import enrich_model


def test_semgrep_scanner_not_available():
    """Test scanner behavior when Semgrep CLI is not available."""
    with patch("shutil.which", return_value=None):
        scanner = SemgrepScanner(Path("/tmp/fake-project"))
        assert not scanner.is_available()
        assert scanner.scan() == []


def test_semgrep_scanner_mock_scan():
    """Test parsing logic when Semgrep outputs results."""
    mock_output = {
        "results": [
            {
                "check_id": "controller-repository-direct-access",
                "path": "src/main/java/com/example/MyController.java",
                "start": {"line": 15, "col": 5},
                "extra": {
                    "message": "Controllers should not access repositories directly.",
                    "severity": "WARNING",
                    "lines": "private final MyRepository repository;"
                }
            }
        ]
    }

    with patch("shutil.which", return_value="/usr/local/bin/semgrep"), \
         patch("subprocess.run") as mock_run:
        
        mock_proc = MagicMock()
        mock_proc.stdout = json_str = json_str = """{
            "results": [
                {
                    "check_id": "controller-repository-direct-access",
                    "path": "src/main/java/com/example/MyController.java",
                    "start": {"line": 15, "col": 5},
                    "extra": {
                        "message": "Controllers should not access repositories directly.",
                        "severity": "WARNING",
                        "lines": "private final MyRepository repository;"
                    }
                }
            ]
        }"""
        mock_run.return_value = mock_proc

        scanner = SemgrepScanner(Path("/tmp/fake-project"))
        assert scanner.is_available()
        
        # Test scan results parsing
        import json
        with patch("json.loads", return_value=mock_output):
            findings = scanner.scan()
            assert len(findings) == 1
            assert findings[0]["rule_id"] == "controller-repository-direct-access"
            assert findings[0]["line"] == 15
            assert "Controllers should not" in findings[0]["message"]


def test_enrich_model_with_semgrep_findings():
    """Test that Semgrep findings are normalized and merged into smells list by enrich_model."""
    base_model = {
        "universal": {
            "classes": [
                {"name": "MyController", "stereotype": "controller", "file": "MyController.java"}
            ]
        },
        "semgrep_findings": [
            {
                "rule_id": "controller-repository-direct-access",
                "file": "MyController.java",
                "line": 10,
                "message": "Controllers should not access repositories directly.",
                "severity": "WARNING",
                "code_snippet": "private MyRepository repo;"
            }
        ]
    }

    # Enrich model
    enriched = enrich_model(base_model)
    
    assert "architecture_analysis" in enriched
    analysis = enriched["architecture_analysis"]
    assert "smells" in analysis
    smells = analysis["smells"]["detected"]
    
    # Verify our semgrep finding is registered as a smell
    semgrep_smells = [s for s in smells if s["type"] == "controller-repository-direct-access"]
    assert len(semgrep_smells) == 1
    assert semgrep_smells[0]["entity"] == "MyController"
    assert semgrep_smells[0]["severity"] == "medium"
    assert "Line 10:" in semgrep_smells[0]["evidence"]
