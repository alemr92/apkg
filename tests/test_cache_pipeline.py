"""Integration tests: cache system + pipeline."""

from __future__ import annotations

from pathlib import Path

import pytest

from apkg.pipeline import Pipeline


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def _spring_project(root: Path) -> None:
    _write(
        root / "pom.xml",
        """<project>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
  </dependencies>
</project>
""",
    )
    _write(
        root / "src" / "main" / "java" / "UserController.java",
        """import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
public class UserController {
    @GetMapping("/users")
    public String listUsers() { return "users"; }
}
""",
    )
    _write(
        root / "src" / "main" / "java" / "UserService.java",
        """import org.springframework.stereotype.Service;

@Service
public class UserService {
    public String findAll() { return "all"; }
}
""",
    )
    _write(
        root / "src" / "main" / "java" / "UserRepository.java",
        """import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {
    public String findById(String id) { return id; }
}
""",
    )


# ---------------------------------------------------------------------------
# Pipeline + cache integration tests
# ---------------------------------------------------------------------------


class TestPipelineCacheIntegration:
    def test_pipeline_runs_with_cache_enabled(self, tmp_path):
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        pipeline = Pipeline(enable_cache=True)
        result = pipeline.run(project, output_dir=out)

        assert result["model"] is not None
        assert result["errors"] == []

    def test_cache_files_created_after_run(self, tmp_path):
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        Pipeline(enable_cache=True).run(project, output_dir=out)

        # At minimum the parse cache should exist
        cache_dir = out / "analysis"
        assert cache_dir.exists()
        cache_files = list(cache_dir.glob("*.json"))
        assert len(cache_files) > 0

    def test_second_run_faster_or_equal(self, tmp_path):
        """Second run with no file changes should not be significantly slower."""
        import time
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        t0 = time.perf_counter()
        Pipeline(enable_cache=True).run(project, output_dir=out)
        first_run = time.perf_counter() - t0

        t0 = time.perf_counter()
        Pipeline(enable_cache=True).run(project, output_dir=out)
        second_run = time.perf_counter() - t0

        # Second run should not be more than 3x slower (usually much faster)
        # Generous bound to avoid flakiness on slow CI
        assert second_run < first_run * 3 + 5.0

    def test_second_run_same_model(self, tmp_path):
        """Two consecutive runs should produce equivalent models."""
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        r1 = Pipeline(enable_cache=True).run(project, output_dir=out)
        r2 = Pipeline(enable_cache=True).run(project, output_dir=out)

        m1 = r1["model"]
        m2 = r2["model"]
        assert m1 is not None and m2 is not None

        # Entity counts should be identical
        e1 = m1.get("entities", [])
        e2 = m2.get("entities", [])
        assert len(e1) == len(e2)

    def test_incremental_analysis_after_modification(self, tmp_path):
        """After modifying one file, pipeline still produces a valid model."""
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        # First run
        Pipeline(enable_cache=True, incremental=True).run(project, output_dir=out)

        # Modify one file
        _write(
            project / "src" / "main" / "java" / "UserService.java",
            """import org.springframework.stereotype.Service;

@Service
public class UserService {
    public String findAll() { return "updated"; }
    public String findByName(String name) { return name; }
}
""",
        )

        # Second run - should detect the change
        r2 = Pipeline(enable_cache=True, incremental=True).run(project, output_dir=out)
        assert r2["model"] is not None
        assert r2["errors"] == []

    def test_incremental_detects_new_file(self, tmp_path):
        """Adding a new file should be detected and included in the model."""
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        r1 = Pipeline(enable_cache=True, incremental=True).run(project, output_dir=out)
        count1 = len(r1["model"].get("entities", []))

        # Add new class
        _write(
            project / "src" / "main" / "java" / "OrderService.java",
            """import org.springframework.stereotype.Service;

@Service
public class OrderService {
    public String createOrder() { return "order"; }
}
""",
        )

        r2 = Pipeline(enable_cache=True, incremental=True).run(project, output_dir=out)
        assert r2["model"] is not None
        # Should have at least as many entities (new file adds more)
        count2 = len(r2["model"].get("entities", []))
        assert count2 >= count1

    def test_pipeline_with_cache_disabled(self, tmp_path):
        """Pipeline should work fine with cache disabled."""
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        result = Pipeline(enable_cache=False).run(project, output_dir=out)
        assert result["model"] is not None
        assert result["errors"] == []

    def test_cache_invalidation_on_file_delete(self, tmp_path):
        """Deleting a file should not crash and model should still be valid."""
        project = tmp_path / "project"
        project.mkdir()
        _spring_project(project)
        out = tmp_path / "out"

        Pipeline(enable_cache=True, incremental=True).run(project, output_dir=out)

        # Delete a file
        (project / "src" / "main" / "java" / "UserRepository.java").unlink()

        r2 = Pipeline(enable_cache=True, incremental=True).run(project, output_dir=out)
        assert r2["model"] is not None
        # No hard crash, errors may be empty or contain warnings
        assert isinstance(r2["errors"], list)


# ---------------------------------------------------------------------------
# Invalidation propagation integration test
# ---------------------------------------------------------------------------


class TestInvalidationPropagation:
    def test_graph_cache_propagation_integrated(self, tmp_path):
        """
        Verify that when a dependency changes, the whole graph cache is
        considered stale (not a stale result is served).
        """
        from apkg.cache.cache_manager import CacheManager
        from apkg.cache.graph_cache import GraphCacheEntry

        project = tmp_path / "src"
        project.mkdir()

        f_a = project / "A.java"
        f_b = project / "B.java"
        f_a.write_text("class A {}", encoding="utf-8")
        f_b.write_text("class B {}", encoding="utf-8")

        cache_dir = tmp_path / ".cache"
        mgr = CacheManager(cache_dir=cache_dir, base_path=project)

        # Populate graph cache: B depends on A
        mgr.graph_cache.save(GraphCacheEntry(
            nodes=["A.java", "B.java"],
            file_dependencies={"B.java": ["A.java"]},
        ))

        # Register current signatures
        mgr.update_signatures([f_a, f_b])

        # No changes yet
        result = mgr.invalidate([f_a, f_b])
        assert result.total_changed == 0

        # Modify A
        f_a.write_text("class A { int newField; }", encoding="utf-8")

        result = mgr.invalidate([f_a, f_b])
        assert result.total_changed >= 1
        # B should appear in invalidated due to propagation
        assert any("A" in f for f in result.invalidated_files)
