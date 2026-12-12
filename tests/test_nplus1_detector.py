"""AN-04: N+1 / data-access-in-loop detector contract."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.nplus1_detector import detect_n_plus_one
from apkg.exporters.findings import collect_model_findings

JAVA_BAD = """
public class OrderService {
    private OrderRepository orderRepository;
    public List<Order> enrich(List<Long> ids) {
        List<Order> out = new ArrayList<>();
        for (Long id : ids) {
            out.add(orderRepository.findById(id).orElse(null));
        }
        return out;
    }
    public Order one(Long id) {
        return orderRepository.findById(id).orElse(null);
    }
}
"""

JAVA_BULK = """
public class BulkService {
    public List<Order> load(List<Long> ids) {
        return orderRepository.findAllById(ids);
    }
}
"""

PY_BAD = """
def enrich_orders(ids):
    out = []
    for oid in ids:
        out.append(Order.objects.get(pk=oid))
    return out

def one(oid):
    return Order.objects.get(pk=oid)
"""

PY_CLEAN = """
def names(orders):
    return [o.name for o in orders]
"""

TS_BAD = """
async function loadAll(ids) {
  const out = [];
  for (const id of ids) {
    out.push(await db.order.findUnique({ where: { id } }));
  }
  return out;
}
"""


def _seed(tmp_path: Path) -> Path:
    (tmp_path / "Bad.java").write_text(JAVA_BAD, encoding="utf-8")
    (tmp_path / "Bulk.java").write_text(JAVA_BULK, encoding="utf-8")
    (tmp_path / "bad.py").write_text(PY_BAD, encoding="utf-8")
    (tmp_path / "clean.py").write_text(PY_CLEAN, encoding="utf-8")
    (tmp_path / "bad.ts").write_text(TS_BAD, encoding="utf-8")
    return tmp_path


def test_java_loop_query_flagged_and_bulk_clean(tmp_path):
    result = detect_n_plus_one(_seed(tmp_path))
    java = [f for f in result["findings"] if f["file"] == "Bad.java"]
    assert java, "expected the in-loop findById to be flagged"
    assert all(f["line"] == 7 and f["loop_line"] == 6 for f in java)
    assert not [f for f in result["findings"] if f["file"] == "Bulk.java"]


def test_python_loop_orm_flagged_once(tmp_path):
    result = detect_n_plus_one(_seed(tmp_path))
    py = [f for f in result["findings"] if f["file"] == "bad.py"]
    assert len(py) == 1
    assert py[0]["symbol"] == ".get"
    assert py[0]["confidence"] == "medium"
    assert not [f for f in result["findings"] if f["file"] == "clean.py"]


def test_ts_loop_db_call_flagged_low_confidence(tmp_path):
    result = detect_n_plus_one(_seed(tmp_path))
    ts = [f for f in result["findings"] if f["file"] == "bad.ts"]
    assert len(ts) == 1
    assert ts[0]["symbol"] == "findUnique"
    assert ts[0]["confidence"] == "low"


def test_collector_normalizes_nplus1_with_provenance(tmp_path):
    result = detect_n_plus_one(_seed(tmp_path))
    collected = collect_model_findings({"n_plus_one_analysis": result})
    mine = [f for f in collected if f.get("source") == "n_plus_one"]
    assert len(mine) == len(result["findings"])
    sample = mine[0]
    assert sample["rule_id"] == "n_plus_one"
    assert sample["finding_id"].startswith("finding:n_plus_one:")
    assert sample["evidence"]["file_path"]
    assert sample["severity"] == "high"


def test_pipeline_attaches_nplus1_analysis(tmp_path):
    from apkg.analysis.quality_signals import attach_quality_signals

    _seed(tmp_path)
    model: dict = {}
    status = attach_quality_signals(model, tmp_path)
    assert status["n_plus_one"]["available"] is True
    assert status["n_plus_one"]["count"] >= 3
    assert model["n_plus_one_analysis"]["available"] is True
