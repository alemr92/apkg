#!/usr/bin/env python3
"""Publish the Knowledge Model JSON Schema (MODEL-02).

The schema is the single source of truth embedded in
``apkg.model.model_builder.MODEL_SCHEMA_V1``; this script materializes it as
``docs/design/model.schema.json`` so consumers (UI, external tooling, CI
validators) can check models without importing Python. Run after schema
changes and commit the result; CI fails if the file drifts.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from apkg.model.model_builder import MODEL_SCHEMA_V1  # noqa: E402

OUTPUT = ROOT / "docs" / "design" / "model.schema.json"


def render_schema() -> str:
    return json.dumps(MODEL_SCHEMA_V1, indent=2, sort_keys=True, ensure_ascii=False) + "\n"


def main() -> int:
    OUTPUT.write_text(render_schema(), encoding="utf-8")
    print(f"Wrote {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
