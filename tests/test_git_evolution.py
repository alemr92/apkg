from __future__ import annotations

from apkg.git.git_evolution import CommitRecord, analyze_bus_factor, analyze_temporal_coupling


def test_temporal_coupling_detects_co_changing_files():
    commits = [
        CommitRecord("c1", "alice", ("src/OrderService.java", "src/BillingClient.java")),
        CommitRecord("c2", "bob", ("src/OrderService.java", "src/BillingClient.java", "README.md")),
        CommitRecord("c3", "alice", ("src/OrderService.java", "src/BillingClient.java")),
    ]

    pairs = analyze_temporal_coupling(commits, min_co_changes=2)
    assert len(pairs) == 1
    assert pairs[0].file_a == "src/BillingClient.java"
    assert pairs[0].file_b == "src/OrderService.java"
    assert pairs[0].co_changes == 3
    assert pairs[0].coupling_ratio == 1.0


def test_bus_factor_flags_knowledge_silo():
    commits = [
        CommitRecord("c1", "alice", ("apkg/scoring/gate.py",)),
        CommitRecord("c2", "alice", ("apkg/scoring/scorer.py",)),
        CommitRecord("c3", "alice", ("apkg/scoring/rules.py",)),
        CommitRecord("c4", "alice", ("apkg/ui/view.tsx",)),
        CommitRecord("c5", "bob", ("apkg/ui/table.tsx",)),
    ]

    modules = {m.module: m for m in analyze_bus_factor(commits, min_commits_for_silo=3)}
    assert modules["apkg/scoring"].bus_factor == 1
    assert modules["apkg/scoring"].silo_risk is True
    assert modules["apkg/ui"].authors == 2
    assert modules["apkg/ui"].silo_risk is False
