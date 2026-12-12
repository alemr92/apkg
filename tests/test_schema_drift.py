"""AN-11: DB schema vs JPA entity drift detector contract."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.schema_drift import (
    detect_schema_drift,
    entity_table_maps,
    parse_ddl_tables,
)
from apkg.exporters.findings import collect_model_findings

DDL = """
CREATE TABLE orders (
    id BIGINT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    status VARCHAR(32),
    legacy_flag BOOLEAN
);

CREATE TABLE customers (
    id BIGINT PRIMARY KEY,
    name VARCHAR(120)
);
"""


def _model() -> dict:
    return {
        "universal": {
            "classes": [
                {
                    "name": "Order",
                    "file": "src/main/java/demo/Order.java",
                    "annotations": ["Entity", "Table"],
                    "annotations_raw": ["@Entity", '@Table(name = "orders")'],
                    "fields": [
                        {"name": "id", "type": "Long", "line": 8},
                        {"name": "customerId", "type": "Long", "line": 10},
                        {"name": "status", "type": "String", "line": 11},
                        {"name": "internalNote", "type": "String", "line": 12},
                    ],
                },
                {
                    "name": "Customer",
                    "file": "src/main/java/demo/Customer.java",
                    "annotations": ["Entity"],
                    "annotations_raw": ["@Entity"],
                    "fields": [
                        {"name": "id", "type": "Long", "line": 5},
                        {"name": "name", "type": "String", "line": 6},
                    ],
                },
                {
                    "name": "AuditLog",
                    "file": "src/main/java/demo/AuditLog.java",
                    "annotations": ["Entity"],
                    "annotations_raw": ["@Entity"],
                    "fields": [{"name": "id", "type": "Long", "line": 4}],
                },
                {
                    "name": "OrderService",
                    "file": "src/main/java/demo/OrderService.java",
                    "annotations": ["Service"],
                    "annotations_raw": ["@Service"],
                    "fields": [{"name": "repo", "type": "OrderRepository", "line": 3}],
                },
            ]
        }
    }


def _seed(tmp_path: Path) -> Path:
    (tmp_path / "schema.sql").write_text(DDL, encoding="utf-8")
    return tmp_path


def test_ddl_parsing_captures_varchar_columns(tmp_path):
    tables = parse_ddl_tables(_seed(tmp_path))
    assert tables["orders"]["columns"] == [
        "id",
        "customer_id",
        "status",
        "legacy_flag",
    ]
    assert tables["customers"]["columns"] == ["id", "name"]


def test_entity_maps_use_table_annotation_and_defaults():
    maps = {m["entity"]: m for m in entity_table_maps(_model())}
    assert maps["Order"]["table"] == "orders"
    assert maps["Order"]["explicit_table"] is True
    assert maps["Order"]["columns"]["customerId"] == "customer_id"
    # Customer has no @Table: default name, plural fallback applies later.
    assert maps["Customer"]["table"] == "customer"
    assert maps["Customer"]["explicit_table"] is False
    assert "OrderService" not in maps


def test_drift_reports_missing_extra_and_plural_fallback(tmp_path):
    drift = detect_schema_drift(_model(), _seed(tmp_path))
    assert drift["available"] is True
    rules = {(f["rule_id"], f["symbol"]) for f in drift["findings"]}

    # Field with no column (high) and DDL column with no field (low).
    assert ("missing_column", "Order.internalNote") in rules
    assert ("extra_column", "orders.legacy_flag") in rules
    # Plural DDL table satisfies the default-named Customer entity.
    assert not [f for f in drift["findings"] if f["symbol"] == "Customer"]
    assert not [f for f in drift["findings"] if f["rule_id"] == "missing_column" and f["symbol"].startswith("Customer")]
    # Entity with no table anywhere is a genuine missing_table.
    assert ("missing_table", "AuditLog") in rules


def test_unavailable_without_either_side(tmp_path):
    no_entities = detect_schema_drift({"universal": {"classes": []}}, _seed(tmp_path))
    assert no_entities["available"] is False
    assert "no JPA entities" in no_entities["reason"]

    empty_dir = tmp_path / "empty"
    empty_dir.mkdir()
    no_ddl = detect_schema_drift(_model(), empty_dir)
    assert no_ddl["available"] is False
    assert "no CREATE TABLE" in no_ddl["reason"]


def test_collector_normalizes_drift_with_provenance(tmp_path):
    drift = detect_schema_drift(_model(), _seed(tmp_path))
    collected = collect_model_findings({"schema_drift_analysis": drift})
    mine = [f for f in collected if f.get("source") == "schema_drift"]
    assert len(mine) == len(drift["findings"])
    sample = mine[0]
    assert sample["rule_id"].startswith("schema_drift:")
    assert sample["finding_id"].startswith("finding:schema_drift:")
    assert sample["evidence"]["file_path"]


def test_pipeline_attaches_schema_drift_status(tmp_path):
    from apkg.analysis.quality_signals import attach_quality_signals

    _seed(tmp_path)
    model = _model()
    status = attach_quality_signals(model, tmp_path)
    assert status["schema_drift"]["available"] is True
    assert status["schema_drift"]["count"] >= 2
    assert model["schema_drift_analysis"]["available"] is True
