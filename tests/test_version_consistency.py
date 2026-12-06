from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.check_versions import check_versions, read_versions  # noqa: E402


def test_every_distribution_artifact_declares_the_same_version():
    assert check_versions() == [], check_versions()
    assert len(set(read_versions().values())) == 1
