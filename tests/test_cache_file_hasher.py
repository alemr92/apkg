"""Unit tests for FileHasher and FileSignature."""

import hashlib
from pathlib import Path

import pytest

from apkg.cache.file_hasher import FileHasher, FileSignature


# ---------------------------------------------------------------------------
# FileSignature tests
# ---------------------------------------------------------------------------


class TestFileSignature:
    def _make(self, sha256="abc123", mtime_ns=1000, size=100):
        return FileSignature(path="foo.java", mtime_ns=mtime_ns, size=size, sha256=sha256)

    def test_equal_same_sha256(self):
        a = self._make(sha256="aabbcc")
        b = self._make(sha256="aabbcc", mtime_ns=9999, size=9999)
        assert a == b

    def test_different_sha256(self):
        a = self._make(sha256="aabbcc")
        b = self._make(sha256="ddeeff")
        assert a != b

    def test_equal_fallback_mtime_size(self):
        # sha256 empty → fallback
        a = FileSignature(path="f", mtime_ns=100, size=50, sha256="")
        b = FileSignature(path="f", mtime_ns=100, size=50, sha256="")
        assert a == b

    def test_different_fallback(self):
        a = FileSignature(path="f", mtime_ns=100, size=50, sha256="")
        b = FileSignature(path="f", mtime_ns=200, size=50, sha256="")
        assert a != b

    def test_has_changed_true(self):
        a = self._make(sha256="aabbcc")
        b = self._make(sha256="ddeeff")
        assert a.has_changed(b)

    def test_has_changed_false(self):
        a = self._make(sha256="aabbcc")
        b = self._make(sha256="aabbcc")
        assert not a.has_changed(b)

    def test_to_dict_roundtrip(self):
        sig = self._make()
        restored = FileSignature.from_dict(sig.to_dict())
        assert restored == sig
        assert restored.path == sig.path

    def test_not_equal_to_non_signature(self):
        sig = self._make()
        assert sig != "not a signature"


# ---------------------------------------------------------------------------
# FileHasher tests
# ---------------------------------------------------------------------------


class TestFileHasher:
    def test_compute_signature_basic(self, tmp_path):
        f = tmp_path / "Example.java"
        f.write_text("class Example {}", encoding="utf-8")

        hasher = FileHasher(base_path=tmp_path)
        sig = hasher.compute_signature(f)

        expected_sha = hashlib.sha256(b"class Example {}").hexdigest()
        assert sig.sha256 == expected_sha
        assert sig.size == len(b"class Example {}")
        assert sig.mtime_ns > 0

    def test_compute_signature_relative_path(self, tmp_path):
        f = tmp_path / "src" / "Foo.java"
        f.parent.mkdir()
        f.write_text("class Foo {}", encoding="utf-8")

        hasher = FileHasher(base_path=tmp_path)
        sig = hasher.compute_signature(f)
        assert "src" in sig.path

    def test_compute_signature_file_not_found(self, tmp_path):
        hasher = FileHasher(base_path=tmp_path)
        with pytest.raises(FileNotFoundError):
            hasher.compute_signature(tmp_path / "nonexistent.java")

    def test_compute_signatures_batch(self, tmp_path):
        files = []
        for i in range(3):
            f = tmp_path / f"Class{i}.java"
            f.write_text(f"class Class{i} {{}}", encoding="utf-8")
            files.append(f)

        hasher = FileHasher(base_path=tmp_path)
        sigs = hasher.compute_signatures(files)

        assert len(sigs) == 3
        for f in files:
            assert any(f.name in k for k in sigs)

    def test_find_changed_files_no_changes(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(base_path=tmp_path)
        old_sigs = hasher.compute_signatures([f])
        changed, added, deleted = hasher.find_changed_files([f], old_sigs)

        assert changed == []
        assert added == []
        assert deleted == []

    def test_find_changed_files_modified(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(base_path=tmp_path)
        old_sigs = hasher.compute_signatures([f])

        # Modify file
        f.write_text("class A { void x(){} }", encoding="utf-8")

        changed, added, deleted = hasher.find_changed_files([f], old_sigs)
        assert len(changed) == 1
        assert added == []
        assert deleted == []

    def test_find_changed_files_added(self, tmp_path):
        f_old = tmp_path / "A.java"
        f_old.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(base_path=tmp_path)
        old_sigs = hasher.compute_signatures([f_old])

        f_new = tmp_path / "B.java"
        f_new.write_text("class B {}", encoding="utf-8")

        changed, added, deleted = hasher.find_changed_files([f_old, f_new], old_sigs)
        assert changed == []
        assert len(added) == 1
        assert deleted == []

    def test_find_changed_files_deleted(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(base_path=tmp_path)
        old_sigs = hasher.compute_signatures([f])

        # Pass empty list - file is "deleted"
        changed, added, deleted = hasher.find_changed_files([], old_sigs)
        assert changed == []
        assert added == []
        assert len(deleted) == 1

    def test_save_and_load_signatures(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(base_path=tmp_path)
        sigs = hasher.compute_signatures([f])

        sig_file = tmp_path / ".cache" / "sigs.json"
        hasher.save_signatures(sig_file, sigs)

        loaded = hasher.load_signatures(sig_file)
        assert len(loaded) == len(sigs)
        for k, v in sigs.items():
            assert k in loaded
            assert loaded[k] == v

    def test_load_signatures_missing_file(self, tmp_path):
        hasher = FileHasher()
        result = hasher.load_signatures(tmp_path / "nofile.json")
        assert result == {}
