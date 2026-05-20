from __future__ import annotations

from apkg.fingerprint import FingerprintCalculator


def test_fingerprint_reproducibility() -> None:
    calc = FingerprintCalculator()
    repo_files = ["src/A.java", "src/B.java"]
    entities = [
        {"name": "A", "type": "service", "file": "A.java", "line": 1},
        {"name": "B", "type": "controller", "file": "B.java", "line": 5},
    ]
    endpoints = ["/api/hello"]

    fp1 = calc.calculate(repo_files=repo_files, entities=entities, endpoints=endpoints)
    fp2 = calc.calculate(repo_files=repo_files, entities=entities, endpoints=endpoints)

    assert fp1 == fp2
    assert set(fp1.keys()) == {"repo_hash", "entities_hash", "endpoints_hash"}


def test_different_repos_different_fingerprints() -> None:
    calc = FingerprintCalculator()
    repo_files_1 = ["src/A.java"]
    repo_files_2 = ["src/A.java", "src/B.java"]
    entities = [{"name": "A", "type": "service"}]
    endpoints: list[str] = []

    fp1 = calc.calculate(repo_files=repo_files_1, entities=entities, endpoints=endpoints)
    fp2 = calc.calculate(repo_files=repo_files_2, entities=entities, endpoints=endpoints)

    assert fp1["repo_hash"] != fp2["repo_hash"]


def test_fingerprint_includes_all_entities() -> None:
    calc = FingerprintCalculator()
    repo_files = ["src/A.java"]
    entities1 = [{"name": "A", "type": "service"}, {"name": "B", "type": "controller"}]
    entities2 = [{"name": "A", "type": "service"}]  # removed B

    fp1 = calc.calculate(repo_files=repo_files, entities=entities1, endpoints=[])
    fp2 = calc.calculate(repo_files=repo_files, entities=entities2, endpoints=[])

    assert fp1["entities_hash"] != fp2["entities_hash"]


def test_canonical_ordering() -> None:
    calc = FingerprintCalculator()
    repo_files_a = ["b.txt", "a.txt"]
    repo_files_b = ["a.txt", "b.txt"]
    entities_a = [
        {"name": "B", "type": "controller", "meta": {"x": 1, "y": 2}},
        {"name": "A", "type": "service", "meta": {"y": 2, "x": 1}},
    ]
    entities_b = [
        {"type": "service", "name": "A", "meta": {"x": 1, "y": 2}},
        {"type": "controller", "name": "B", "meta": {"y": 2, "x": 1}},
    ]

    fp_a = calc.calculate(repo_files=repo_files_a, entities=entities_a, endpoints=[])
    fp_b = calc.calculate(repo_files=repo_files_b, entities=entities_b, endpoints=[])

    assert fp_a["repo_hash"] == fp_b["repo_hash"]
    assert fp_a["entities_hash"] == fp_b["entities_hash"]

