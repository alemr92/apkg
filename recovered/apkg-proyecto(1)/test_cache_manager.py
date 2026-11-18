"""Unit tests for CacheManager and CacheStats."""

from pathlib import Path

import pytest

from apkg.cache.cache_manager import CacheManager, CacheStats
from apkg.cache.insights_cache import InsightsCacheEntry


# ---------------------------------------------------------------------------
# CacheStats tests
# ---------------------------------------------------------------------------


class TestCacheStats:
    def test_initial_zeros(self):
        s = CacheStats()
        assert s.parse_hits == 0
        assert s.parse_misses == 0
        assert s.parse_hit_rate == 0.0
        assert s.overall_hit_rate == 0.0

    def test_parse_hit_rate(self):
        s = CacheStats(parse_hits=3, parse_misses=1)
        assert s.parse_hit_rate == pytest.approx(0.75)

    def test_graph_hit_rate(self):
        s = CacheStats(graph_hits=1, graph_misses=1)
        assert s.graph_hit_rate == pytest.approx(0.5)

    def test_insights_hit_rate(self):
        s = CacheStats(insights_hits=9, insights_misses=1)
        assert s.insights_hit_rate == pytest.approx(0.9)

    def test_overall_hit_rate(self):
        s = CacheStats(files_analyzed=2, files_cached=8)
        assert s.overall_hit_rate == pytest.approx(0.8)

    def test_to_dict_contains_rates(self):
        s = CacheStats(parse_hits=1, parse_misses=1)
        d = s.to_dict()
        assert "parse_hit_rate" in d
        assert "overall_hit_rate" in d
        assert d["parse_hit_rate"] == pytest.approx(0.5, abs=0.01)


# ---------------------------------------------------------------------------
# CacheManager tests
# ---------------------------------------------------------------------------


class TestCacheManager:
    def _manager(self, tmp_path):
        return CacheManager(
            cache_dir=tmp_path / "cache",
            base_path=tmp_path,
        )

    def test_init_creates_no_files_eagerly(self, tmp_path):
        mgr = self._manager(tmp_path)
        # Cache dir shouldn't have files until data is written
        cache_dir = tmp_path / "cache"
        assert not cache_dir.exists() or not any(cache_dir.iterdir())

    def test_detect_changes_first_run_all_added(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        mgr = self._manager(tmp_path)
        result = mgr.detect_changes([f])

        # On first run everything is "added"
        assert result.total_changed >= 1

    def test_update_signatures_then_no_changes(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        mgr = self._manager(tmp_path)
        mgr.update_signatures([f])

        result = mgr.detect_changes([f])
        assert result.total_changed == 0

    def test_invalidate_on_modified_file(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        mgr = self._manager(tmp_path)
        mgr.update_signatures([f])

        # Modify file
        f.write_text("class A { int x; }", encoding="utf-8")

        result = mgr.invalidate([f])
        assert result.total_changed >= 1

    def test_invalidate_no_changes_returns_empty(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        mgr = self._manager(tmp_path)
        mgr.update_signatures([f])

        result = mgr.invalidate([f])
        assert result.total_changed == 0
        assert result.total_invalidated == 0

    def test_get_insights_miss_increments_stats(self, tmp_path):
        mgr = self._manager(tmp_path)
        entry = mgr.get_insights("A.java")
        assert entry is None
        assert mgr.stats.insights_misses == 1

    def test_get_insights_hit_increments_stats(self, tmp_path):
        from apkg.cache.insights_cache import InsightsCacheEntry
        mgr = self._manager(tmp_path)
        mgr.insights_cache.set("A.java", InsightsCacheEntry(file_path="A.java", quality_score=88.0))

        entry = mgr.get_insights("A.java")
        assert entry is not None
        assert entry.quality_score == 88.0
        assert mgr.stats.insights_hits == 1

    def test_flush_persists_insights(self, tmp_path):
        mgr = self._manager(tmp_path)
        mgr.insights_cache.set("A.java", InsightsCacheEntry(file_path="A.java", quality_score=55.0))
        mgr.flush()

        cache_file = tmp_path / "cache" / "insights_cache.json"
        assert cache_file.exists()

    def test_clear_all_resets_everything(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        mgr = self._manager(tmp_path)
        mgr.update_signatures([f])
        mgr.insights_cache.set("A.java", InsightsCacheEntry(file_path="A.java"))

        mgr.clear_all()

        assert mgr.signatures == {}
        assert mgr.insights_cache.get("A.java") is None

    def test_save_stats_creates_file(self, tmp_path):
        mgr = self._manager(tmp_path)
        mgr.stats.parse_hits = 5
        mgr.save_stats()

        stats_file = tmp_path / "cache" / "cache_stats.json"
        assert stats_file.exists()
        import json
        data = json.loads(stats_file.read_text())
        assert data["parse_hits"] == 5

    def test_get_stats_returns_same_object(self, tmp_path):
        mgr = self._manager(tmp_path)
        mgr.stats.parse_hits = 7
        assert mgr.get_stats().parse_hits == 7

    def test_signatures_persist_across_instances(self, tmp_path):
        f = tmp_path / "A.java"
        f.write_text("class A {}", encoding="utf-8")

        mgr1 = self._manager(tmp_path)
        mgr1.update_signatures([f])

        # Second manager reads signatures from disk
        mgr2 = self._manager(tmp_path)
        result = mgr2.detect_changes([f])
        assert result.total_changed == 0
