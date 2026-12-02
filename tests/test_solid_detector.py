from __future__ import annotations

from apkg.smells.detectors import SolidDetector
from apkg.smells.smell_engine import SmellEngine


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


def test_smell_engine_includes_solid_detector():
    model = {
        "entities": {
            "services": [
                {
                    "name": "CheckoutService",
                    "methods": [],
                    "dependencies": ["StripeGatewayImpl"],
                }
            ]
        }
    }
    report = SmellEngine().detect_all(model)
    solid_hits = [
        s for s in report["smells"] if (s.get("metrics") or {}).get("solid_principle") == "DIP"
    ]
    assert len(solid_hits) == 1
