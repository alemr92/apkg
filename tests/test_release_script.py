"""Release preparation helpers (OPS-06): notes, checksums, version source."""

from __future__ import annotations

import hashlib
from pathlib import Path

from scripts.release import (
    ROOT,
    changelog_since,
    current_version,
    sha256_file,
    write_checksums,
    write_release_notes,
)


def test_current_version_matches_package():
    from apkg import __version__

    assert current_version() == __version__


def test_write_release_notes_format(tmp_path, monkeypatch):
    import scripts.release as release_module

    monkeypatch.setattr(release_module, "ROOT", tmp_path)
    path = write_release_notes("9.9.9", "v9.0.0", ["feat(x): thing (abc1234)"])

    text = path.read_text(encoding="utf-8")
    assert "# APKG 9.9.9" in text
    assert "v9.0.0" in text
    assert "feat(x): thing" in text


def test_write_checksums_covers_artifacts(tmp_path):
    (tmp_path / "a.txt").write_text("alpha", encoding="utf-8")
    (tmp_path / "b.bin").write_bytes(b"\x00\x01\x02")

    sums = write_checksums(tmp_path)

    lines = sums.read_text(encoding="utf-8").strip().splitlines()
    assert len(lines) == 2
    for line in lines:
        digest, name = line.split(None, 1)
        assert hashlib.sha256((tmp_path / name.strip()).read_bytes()).hexdigest() == digest


def test_sha256_file_matches_hashlib(tmp_path):
    target = tmp_path / "data.bin"
    target.write_bytes(b"hello apkg")
    assert sha256_file(target) == hashlib.sha256(b"hello apkg").hexdigest()


def test_changelog_since_current_head_is_nonempty():
    entries = changelog_since(None, limit=5)
    assert entries  # real history exists in this repo
    assert all("(" in entry for entry in entries)
