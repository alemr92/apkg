from __future__ import annotations

from apkg.smells.detectors import SolidDetector


def test_solid_detector_identifies_all_five_principles():
    model = {
        "entities": {
            "services": [
                {
                    "name": "MegaOrderService",
                    "file_path": "src/MegaOrderService.java",
                    "methods": [
                        {"name": f"step{i}", "complexity": 14 if i == 0 else 2}
                        for i in range(10)
                    ],
                    "dependencies": [
                        "UserRepo",
                        "OrderRepo",
                        "PaymentClientImpl",
                        "TaxCalc",
                        "Mailer",
                        "AuditLog",
                    ],
                },
                {
                    "name": "ReadOnlyOrderStore",
                    "extends": "BaseOrderStore",
                    "methods": [{"name": "save", "throws_unsupported": True}],
                    "dependencies": [],
                },
            ],
            "classes": [
                {
                    "name": "MonolithGateway",
                    "is_interface": True,
                    "methods": [{"name": f"op{i}"} for i in range(12)],
                    "dependencies": [],
                }
            ],
        }
    }

    smells = SolidDetector().detect(model)
    principles = {
        (s.metrics or {}).get("solid_principle")
        for s in smells
    }

    assert principles == {"SRP", "OCP", "LSP", "ISP", "DIP"}
