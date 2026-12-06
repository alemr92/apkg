from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.check_tracked_artifacts import find_tracked_artifacts  # noqa: E402


def test_no_generated_artifacts_are_tracked():
    artifacts = find_tracked_artifacts(ROOT)
    assert artifacts == [], (
        "Tracked generated artifacts: "
        + ", ".join(artifacts[:10])
        + ". Run `git rm -r --cached <path>`."
    )
