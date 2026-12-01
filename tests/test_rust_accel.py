from __future__ import annotations

from apkg.graph.rust_accel import detect_cycles_fast


def test_detect_cycles_fast_finds_scc():
    cycles = detect_cycles_fast(
        [
            ("OrderService", "BillingService"),
            ("BillingService", "OrderService"),
            ("OrderController", "OrderService"),
        ]
    )
    assert cycles == [["BillingService", "OrderService"]]
