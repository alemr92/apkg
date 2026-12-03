"""Generate docs/API_REFERENCE.md from the live FastAPI OpenAPI schema (DOC-03)."""
from __future__ import annotations

from pathlib import Path

from apkg.server.app import create_app

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "API_REFERENCE.md"


def main() -> int:
    schema = create_app().openapi()
    info = schema.get("info") or {}
    paths = schema.get("paths") or {}

    lines = [
        f"# {info.get('title', 'APKG API')} — Reference ({info.get('version', 'unknown')})",
        "",
        "Generated automatically from `apkg.server.app:create_app().openapi()`.",
        "",
        "| Method | Path | Tag | Summary | 2xx Schema |",
        "| --- | --- | --- | --- | --- |",
    ]

    for path in sorted(paths):
        ops = paths[path]
        for method in ("get", "post", "put", "patch", "delete"):
            if method not in ops:
                continue
            op = ops[method]
            tag = ", ".join(op.get("tags") or ["default"])
            summary = (op.get("summary") or op.get("operationId") or "").replace("|", "\\|")
            responses = op.get("responses") or {}
            ok_resp = next((v for k, v in responses.items() if str(k).startswith("2")), {})
            ref = (
                ((ok_resp.get("content") or {}).get("application/json") or {})
                .get("schema", {})
                .get("$ref", "")
            )
            schema_name = ref.split("/")[-1] if ref else "inline/json"
            lines.append(f"| `{method.upper()}` | `{path}` | {tag} | {summary} | `{schema_name}` |")

    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({len(lines) - 6} operations)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
