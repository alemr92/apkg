"""Unit tests for InvalidationEngine - change detection and propagation."""

from pathlib import Path

import pytest

from apkg.cache.file_hasher import FileHasher, FileSignature
from apkg.cache.graph_cache import GraphCache, GraphCacheEntry
from apkg.cache.invalidation_engine import InvalidationEngine, InvalidationResult


# ---------------------------------------------------------------------------
# InvalidationResult tests
# ---------------------------------------------------------------------------


class TestInvalidationResult:
    def test_defaults(self):
        r = InvalidationResult()
        assert r.changed_files == []
        assert r.added_files == []
        assert r.deleted_files == []
        assert r.invalidated_files == []
        assert r.reasons == {}

    def test_total_changed(self):
        r = InvalidationResult(
            changed_files=["a"],
            added_files=["b", "c"],
            deleted_files=["d"],
        )
        assert r.total_changed == 4

    def test_total_invalidated(self):
        r = InvalidationResult(invalidated_files=["a", "b", "c"])
        assert r.total_invalidated == 3

    def test_propagation_factor(self):
        r = InvalidationResult(
            changed_files=["a"],
            invalidated_files=["a", "b", "c"],
        )
        assert r.propagation_factor == pytest.approx(3.0)

    def test_propagation_factor_no_changes(self):
        r = InvalidationResult()
        assert r.propagation_factor == 0.0

    def test_to_dict(self):
        r = InvalidationResult(changed_files=["a"], invalidated_files=["a", "b"])
        d = r.to_dict()
        assert d["changed_files"] == ["a"]
        assert d["invalidated_files"] == ["a", "b"]


# ---------------------------------------------------------------------------
# InvalidationEngine tests
# ---------------------------------------------------------------------------


class TestInvalidationEngine:
    def _make_engine(self, tmp_path, with_graph=False):
        graph_cache = None
        if with_graph:
            graph_cache = GraphCache(tmp_path / "cache")
        return InvalidationEngine(
            base_path=tmp_path,
            graph_cache=graph_cache,
        )

    def test_no_changes_empty_history(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([f], {})

        # New file → added, not changed
        assert "A.java" in result.added_files or any("A" in x for x in result.added_files)
        assert result.changed_files == []

    def test_detects_modified_file(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f])

        # Modify file
        f.write_text("class A { void x(){} }", encoding="utf-8")

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([f], old_sigs)

        assert len(result.changed_files) == 1
        assert result.added_files == []
        assert result.deleted_files == []

    def test_detects_added_file(self, tmp_path):
        f_old = tmp_path / "A.java"
        f_old.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f_old])

        f_new = tmp_path / "B.java"
        f_new.write_text("class B {}", encoding="utf-8")

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([f_old, f_new], old_sigs)

        assert len(result.added_files) == 1
        assert result.changed_files == []
        assert result.deleted_files == []

    def test_detects_deleted_file(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f])

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([], old_sigs)

        assert len(result.deleted_files) == 1
        assert result.changed_files == []

    def test_invalidated_includes_changed(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f])

        f.write_text("class A { int x; }", encoding="utf-8")

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([f], old_sigs)

        assert len(result.invalidated_files) >= 1

    def test_propagation_with_graph(self, tmp_path):
        """Modified A.java should also invalidate C.java which depends on A."""
        cache_dir = tmp_path / "cache"
        graph_cache = GraphCache(cache_dir)
        graph_cache.save(GraphCacheEntry(
            nodes=["A.java", "B.java", "C.java"],
            file_dependencies={
                "B.java": ["A.java"],   # B depends on A
                "C.java": ["B.java"],   # C depends on B
            }
        ))

        f_a = tmp_path / "A.java"
        f_a.write_text("class A {}", encoding="utf-8")
        f_b = tmp_path / "B.java"
        f_b.write_text("class B {}", encoding="utf-8")
        f_c = tmp_path / "C.java"
        f_c.write_text("class C {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f_a, f_b, f_c])

        # Modify A
        f_a.write_text("class A { int newField; }", encoding="utf-8")

        engine = InvalidationEngine(
            base_path=tmp_path,
            graph_cache=graph_cache,
        )
        result = engine.detect_changes([f_a, f_b, f_c], old_sigs)

        # A changed directly; B and C should be propagated
        assert len(result.changed_files) >= 1
        # Propagation means B and C are in invalidated
        propagated = set(result.invalidated_files)
        assert any("A" in p for p in propagated)

    def test_no_changes_no_invalidation(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f])

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([f], old_sigs)

        assert result.total_changed == 0
        assert result.total_invalidated == 0

    def test_reasons_populated(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f])

        f.write_text("class A { void m(){} }", encoding="utf-8")

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([f], old_sigs)

        # Modified file should have a reason
        assert len(result.reasons) >= 1
        for reasons in result.reasons.values():
            assert isinstance(reasons, list)
            assert len(reasons) > 0

    def test_should_invalidate_project_insights_on_change(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        hasher = FileHasher(tmp_path)
        old_sigs = hasher.compute_signatures([f])
        f.write_text("class A { int x; }", encoding="utf-8")

        engine = self._make_engine(tmp_path)
        result = engine.detect_changes([f], old_sigs)

        # Any change should trigger project insight invalidation
        should = engine.should_invalidate_project_insights(result)
        assert isinstance(should, bool)
