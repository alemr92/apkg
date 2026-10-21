"""Unit tests for GraphCache and InsightsCache."""

import json
from pathlib import Path

import pytest

from apkg.cache.graph_cache import GraphCache, GraphCacheEntry
from apkg.cache.insights_cache import InsightsCache, InsightsCacheEntry


# ---------------------------------------------------------------------------
# GraphCacheEntry tests
# ---------------------------------------------------------------------------


class TestGraphCacheEntry:
    def test_default_values(self):
        entry = GraphCacheEntry()
        assert entry.nodes == []
        assert entry.edges == []
        assert entry.metrics == {}
        assert entry.file_dependencies == {}
        assert entry.version == "1.0"

    def test_to_dict_roundtrip(self):
        entry = GraphCacheEntry(
            nodes=["A", "B"],
            edges=[("A", "B", "imports")],
            metrics={"density": 0.5},
            file_dependencies={"A.java": ["B.java"]},
        )
        restored = GraphCacheEntry.from_dict(entry.to_dict())
        assert restored.nodes == entry.nodes
        assert restored.metrics == entry.metrics
        assert restored.file_dependencies == entry.file_dependencies
        assert len(restored.edges) == 1
        assert restored.edges[0][0] == "A"

    def test_from_dict_missing_fields(self):
        entry = GraphCacheEntry.from_dict({})
        assert entry.nodes == []
        assert entry.version == "1.0"


# ---------------------------------------------------------------------------
# GraphCache tests
# ---------------------------------------------------------------------------


class TestGraphCache:
    def test_get_empty(self, tmp_path):
        cache = GraphCache(tmp_path)
        assert cache.get() is None

    def test_save_and_get(self, tmp_path):
        cache = GraphCache(tmp_path)
        entry = GraphCacheEntry(nodes=["Foo", "Bar"], edges=[("Foo", "Bar", "calls")])
        cache.save(entry)

        result = cache.get()
        assert result is not None
        assert "Foo" in result.nodes
        assert len(result.edges) == 1

    def test_save_persists_to_disk(self, tmp_path):
        cache = GraphCache(tmp_path)
        cache.save(GraphCacheEntry(nodes=["X"]))

        # New instance reads from disk
        cache2 = GraphCache(tmp_path)
        result = cache2.load()
        assert result is not None
        assert "X" in result.nodes

    def test_load_missing_returns_none(self, tmp_path):
        cache = GraphCache(tmp_path)
        assert cache.load() is None

    def test_load_corrupt_file_returns_none(self, tmp_path):
        cache_file = tmp_path / "graph_cache.json"
        cache_file.write_text("not json", encoding="utf-8")
        cache = GraphCache(tmp_path)
        assert cache.load() is None

    def test_load_wrong_version_returns_none(self, tmp_path):
        cache_file = tmp_path / "graph_cache.json"
        cache_file.write_text(json.dumps({"version": "9.9", "nodes": []}), encoding="utf-8")
        cache = GraphCache(tmp_path)
        assert cache.load() is None

    def test_update_nodes(self, tmp_path):
        cache = GraphCache(tmp_path)
        cache.save(GraphCacheEntry(nodes=["A"]))
        cache.update(nodes=["A", "B"])
        assert "B" in cache.get().nodes

    def test_update_file_dependencies(self, tmp_path):
        cache = GraphCache(tmp_path)
        cache.save(GraphCacheEntry())
        cache.update(file_dependencies={"A.java": ["B.java"]})
        assert cache.get_file_dependencies("A.java") == ["B.java"]

    def test_get_dependents(self, tmp_path):
        cache = GraphCache(tmp_path)
        entry = GraphCacheEntry(file_dependencies={"A.java": ["B.java"], "C.java": ["B.java"]})
        cache.save(entry)
        dependents = cache.get_dependents("B.java")
        assert "A.java" in dependents
        assert "C.java" in dependents

    def test_get_dependents_empty(self, tmp_path):
        cache = GraphCache(tmp_path)
        cache.save(GraphCacheEntry())
        assert cache.get_dependents("X.java") == []

    def test_invalidate_files(self, tmp_path):
        cache = GraphCache(tmp_path)
        entry = GraphCacheEntry(
            nodes=["A", "B"],
            file_dependencies={"A.java": ["B.java"]},
        )
        cache.save(entry)
        cache.invalidate_files(["A.java"])
        assert cache.get_file_dependencies("A.java") == []

    def test_clear(self, tmp_path):
        cache = GraphCache(tmp_path)
        cache.save(GraphCacheEntry(nodes=["A", "B"]))
        cache.clear()
        assert cache.get().nodes == []

    def test_flush_writes_dirty(self, tmp_path):
        cache = GraphCache(tmp_path)
        cache.save(GraphCacheEntry(nodes=["A"]))
        cache.update(nodes=["A", "B"])
        cache.flush()

        cache2 = GraphCache(tmp_path)
        result = cache2.load()
        assert result is not None
        assert "B" in result.nodes


# ---------------------------------------------------------------------------
# InsightsCacheEntry tests
# ---------------------------------------------------------------------------


class TestInsightsCacheEntry:
    def test_defaults(self):
        entry = InsightsCacheEntry()
        assert entry.file_path == ""
        assert entry.complexity == {}
        assert entry.smells == []
        assert entry.quality_score == 0.0
        assert entry.version == "1.0"

    def test_to_dict_roundtrip(self):
        entry = InsightsCacheEntry(
            file_path="A.java",
            complexity={"cyclomatic": 5},
            smells=[{"type": "GodClass"}],
            quality_score=75.5,
        )
        restored = InsightsCacheEntry.from_dict(entry.to_dict())
        assert restored.file_path == "A.java"
        assert restored.complexity["cyclomatic"] == 5
        assert restored.quality_score == 75.5
        assert len(restored.smells) == 1


# ---------------------------------------------------------------------------
# InsightsCache tests
# ---------------------------------------------------------------------------


class TestInsightsCache:
    def test_get_missing(self, tmp_path):
        cache = InsightsCache(tmp_path)
        assert cache.get("A.java") is None

    def test_set_and_get(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.set("A.java", InsightsCacheEntry(file_path="A.java", quality_score=80.0))
        entry = cache.get("A.java")
        assert entry is not None
        assert entry.quality_score == 80.0

    def test_save_and_load(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.set("A.java", InsightsCacheEntry(file_path="A.java", quality_score=90.0))
        cache.save()

        cache2 = InsightsCache(tmp_path)
        entries = cache2.load()
        assert "A.java" in entries
        assert entries["A.java"].quality_score == 90.0

    def test_load_missing_file(self, tmp_path):
        cache = InsightsCache(tmp_path)
        result = cache.load()
        assert result == {}

    def test_load_corrupt_file(self, tmp_path):
        cache_file = tmp_path / "insights_cache.json"
        cache_file.write_text("invalid json", encoding="utf-8")
        cache = InsightsCache(tmp_path)
        result = cache.load()
        assert result == {}

    def test_load_wrong_version(self, tmp_path):
        cache_file = tmp_path / "insights_cache.json"
        cache_file.write_text(json.dumps({"version": "9.9", "entries": {}}), encoding="utf-8")
        cache = InsightsCache(tmp_path)
        result = cache.load()
        assert result == {}

    def test_update_partial(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.set("A.java", InsightsCacheEntry(file_path="A.java", quality_score=50.0))
        cache.update("A.java", quality_score=99.0, complexity={"cyclomatic": 3})
        entry = cache.get("A.java")
        assert entry.quality_score == 99.0
        assert entry.complexity["cyclomatic"] == 3

    def test_invalidate_files(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.set("A.java", InsightsCacheEntry(file_path="A.java"))
        cache.set("B.java", InsightsCacheEntry(file_path="B.java"))
        cache.invalidate_files(["A.java"])
        assert cache.get("A.java") is None
        assert cache.get("B.java") is not None

    def test_invalidate_project(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.set("project", InsightsCacheEntry(file_path="project"))
        cache.set("A.java", InsightsCacheEntry(file_path="A.java"))
        cache.invalidate_project()
        assert cache.get("project") is None
        assert cache.get("A.java") is not None

    def test_clear(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.set("A.java", InsightsCacheEntry(file_path="A.java"))
        cache.clear()
        assert cache.get("A.java") is None

    def test_no_save_if_not_dirty(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.save()  # Should not create file
        assert not (tmp_path / "insights_cache.json").exists()

    def test_flush(self, tmp_path):
        cache = InsightsCache(tmp_path)
        cache.set("A.java", InsightsCacheEntry(file_path="A.java", quality_score=42.0))
        cache.flush()
        assert (tmp_path / "insights_cache.json").exists()
