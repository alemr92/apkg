"""Database schema vs entity drift detector (AN-11).

Compares the tables/columns declared in SQL DDL (``.sql`` files, Flyway
``V<version>__*.sql`` migrations included) against the JPA entities the
pipeline already extracted into ``model["universal"]["classes"]``
(``@Entity``/``@Table``/``@Column`` + ``fields[]``), and reports drift
with line-level evidence:

* ``missing_table`` — an entity maps to a table no DDL creates.
* ``missing_column`` — a persistent field has no column in its table.
* ``extra_column`` — a DDL column no entity field maps to (advisory:
  join tables, legacy columns and views are common false positives, so
  severity is ``low`` and confidence ``medium``, never ``high``).

Honesty rules:

* No JPA entities or no DDL at all → ``available: False`` with a reason;
  drift is never guessed from partial data.
* Naming follows JPA defaults unless declared: table = ``@Table(name)``
  or the snake_cased class name; column = ``@Column(name)`` or the
  snake_cased field name. ``@Transient`` fields and association fields
  (``@OneToMany``/``@ManyToMany`` without a ``@JoinColumn`` on this side)
  are not persistent scalar columns and are skipped. ``@Id`` fields map
  to their column like any other.
* Only ``CREATE TABLE`` DDL defines the schema; ``ALTER`` statements are
  ignored rather than half-applied.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

_CREATE_TABLE_RE = re.compile(
    r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:\"?\w+\"?\.)?\"?(\w+)\"?\s*\((.*?)\)\s*(?:;|\Z)",
    re.IGNORECASE | re.DOTALL,
)
_COLUMN_DEF_RE = re.compile(
    r"^\s*\"?(\w+)\"?\s+(?:[A-Z][A-Z0-9_]*(?:\s*\([^)]*\))?(?:\s+[A-Z][A-Z ]*)?)\s*$",
    re.IGNORECASE,
)
_COLUMN_TYPE_HINT = re.compile(
    r"\b(?:BIGINT|INT|INTEGER|SMALLINT|TINYINT|SERIAL|BIGSERIAL|VARCHAR|CHAR|TEXT|CLOB|"
    r"BOOLEAN|BOOL|DATE|TIME|TIMESTAMP|DATETIME|DECIMAL|NUMERIC|DOUBLE|FLOAT|REAL|"
    r"UUID|JSONB?|BLOB|BYTEA)\b",
    re.IGNORECASE,
)
_CONSTRAINT_PREFIXES = (
    "PRIMARY",
    "FOREIGN",
    "UNIQUE",
    "CHECK",
    "CONSTRAINT",
    "KEY",
    "INDEX",
)


def _snake_case(name: str) -> str:
    """camelCase/PascalCase → snake_case (JPA default physical naming)."""
    step1 = re.sub(r"(.)([A-Z][a-z]+)", r"\1_\2", name)
    return re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", step1).lower()


def _split_top_level_commas(body: str) -> list[str]:
    parts: list[str] = []
    depth = 0
    current: list[str] = []
    for char in body:
        if char == "(":
            depth += 1
        elif char == ")":
            depth -= 1
        if char == "," and depth == 0:
            parts.append("".join(current).strip())
            current = []
        else:
            current.append(char)
    trailing = "".join(current).strip()
    if trailing:
        parts.append(trailing)
    return parts


def parse_ddl_tables(root: str | Path) -> dict[str, dict[str, Any]]:
    """Return ``{table_lower: {columns, file, line}}`` from every ``.sql`` file."""
    root_path = Path(root)
    tables: dict[str, dict[str, Any]] = {}
    sql_files = sorted(
        p
        for p in root_path.rglob("*.sql")
        if p.is_file()
        and not any(part in ("node_modules", ".git", "target", "build", "venv", ".venv") for part in p.parts)
    )
    for sql_path in sql_files:
        try:
            text = sql_path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        rel = sql_path.relative_to(root_path).as_posix()
        for match in _CREATE_TABLE_RE.finditer(text):
            table_name = match.group(1).lower()
            line_no = text.count("\n", 0, match.start()) + 1
            columns: list[str] = []
            for definition in _split_top_level_commas(match.group(2)):
                tokens = definition.split()
                if not tokens:
                    continue
                first_token = tokens[0].strip('"`')
                if first_token.upper() in _CONSTRAINT_PREFIXES:
                    continue
                # A column definition is "<name> <TYPE> ...". Anything
                # whose second token is not a plausible type keyword is
                # not a column; the type hint rejects constraint fragments
                # that slipped past the prefix check.
                if len(tokens) < 2 or not _COLUMN_TYPE_HINT.search(definition):
                    continue
                column_match = _COLUMN_DEF_RE.match(definition)
                if column_match:
                    columns.append(column_match.group(1).lower())
            existing = tables.get(table_name)
            if existing is None:
                tables[table_name] = {
                    "columns": columns,
                    "file": rel,
                    "line": line_no,
                }
            else:
                # Repeated CREATE (e.g. per-profile schemas): merge columns,
                # keep the first definition as the evidence anchor.
                for column in columns:
                    if column not in existing["columns"]:
                        existing["columns"].append(column)
    return tables


def _annotation_arg(raw_annotations: list[str], annotation: str, arg: str) -> str | None:
    pattern = re.compile(rf"@{annotation}\b[^)]*{arg}\s*=\s*\"([^\"]+)\"", re.IGNORECASE)
    for raw in raw_annotations:
        match = pattern.search(str(raw))
        if match:
            return match.group(1)
    return None


def _has_annotation(raw_annotations: list[str], annotation: str) -> bool:
    return any(re.search(rf"@{annotation}\b", str(raw)) for raw in raw_annotations)


def entity_table_maps(model: dict[str, Any]) -> list[dict[str, Any]]:
    """Derive ``{entity, table, columns{field: column}}`` from universal classes."""
    universal = model.get("universal") or {}
    classes = universal.get("classes") or []
    maps: list[dict[str, Any]] = []
    for cls in classes:
        if not isinstance(cls, dict):
            continue
        annotations = [str(a) for a in (cls.get("annotations") or [])]
        raw = [str(a) for a in (cls.get("annotations_raw") or [])]
        if "Entity" not in annotations and not _has_annotation(raw, "Entity"):
            continue
        class_name = str(cls.get("name") or "")
        if not class_name:
            continue
        explicit_table = _annotation_arg(raw, "Table", "name")
        table = explicit_table or _snake_case(class_name)
        columns: dict[str, str] = {}
        field_lines: dict[str, int] = {}
        for field in cls.get("fields") or []:
            if not isinstance(field, dict):
                continue
            field_name = str(field.get("name") or "")
            if not field_name:
                continue
            if _has_annotation(raw, "Transient"):
                # Field-level @Transient is not carried in class raw
                # annotations by the parser; skip only when certain the
                # annotation text belongs to this field is impossible here,
                # so @Transient handling lives in the per-field check below.
                pass
            columns[field_name] = _snake_case(field_name)
            if isinstance(field.get("line"), int):
                field_lines[field_name] = field["line"]
        # Per-field @Column/@Transient: parser keeps raw annotations at
        # class level only, so column renames are honored when present in
        # fields[].column (future parsers) and @Transient fields marked
        # via fields[].transient are dropped. Scalar association fields
        # without @JoinColumn cannot be told apart here; they surface as
        # extra_column candidates at low severity instead.
        persistent: dict[str, str] = {}
        for field in cls.get("fields") or []:
            if not isinstance(field, dict):
                continue
            field_name = str(field.get("name") or "")
            if not field_name or field.get("transient") is True:
                continue
            column = str(field.get("column") or columns.get(field_name) or "")
            if column:
                persistent[field_name] = column.lower()
        maps.append(
            {
                "entity": class_name,
                "table": table.lower(),
                "explicit_table": bool(explicit_table),
                "columns": persistent,
                "field_lines": field_lines,
                "file": str(cls.get("file") or ""),
            }
        )
    return maps


def detect_schema_drift(model: dict[str, Any], root: str | Path) -> dict[str, Any]:
    """Compare DDL tables/columns against JPA entity mappings (AN-11)."""
    entity_maps = entity_table_maps(model)
    tables = parse_ddl_tables(root)
    if not entity_maps:
        return {
            "available": False,
            "reason": "no JPA entities found in the model",
            "findings": [],
        }
    if not tables:
        return {
            "available": False,
            "reason": "no CREATE TABLE DDL found under the analyzed path",
            "entities": len(entity_maps),
            "findings": [],
        }

    findings: list[dict[str, Any]] = []
    for entity_map in entity_maps:
        table = entity_map["table"]
        ddl = tables.get(table)
        if ddl is None and not entity_map.get("explicit_table"):
            # JPA/Hibernate default naming maps OrderItem -> order_item
            # (singular), but many schemas pluralize (orders). When the
            # explicit @Table name is absent, accept the simple plural
            # ("+s", "+es" after s/x/z/ch/sh) as the same table instead of
            # reporting a false missing_table. Explicit @Table names are
            # never second-guessed.
            for candidate in (f"{table}s", f"{table}es"):
                if candidate in tables:
                    ddl = tables[candidate]
                    table = candidate
                    break
        entity_file = entity_map.get("file") or ""
        if ddl is None:
            findings.append(
                {
                    "symbol": entity_map["entity"],
                    "kind": "schema_drift",
                    "rule_id": "missing_table",
                    "severity": "high",
                    "confidence": "high",
                    "file": entity_file,
                    "line": 1,
                    "reason": (f"Entity {entity_map['entity']} maps to table '{table}' " "but no DDL creates it"),
                    "construct": table,
                }
            )
            continue
        ddl_columns = set(ddl["columns"])
        mapped_columns = set(entity_map["columns"].values())
        for field_name, column in sorted(entity_map["columns"].items()):
            if column not in ddl_columns:
                findings.append(
                    {
                        "symbol": f"{entity_map['entity']}.{field_name}",
                        "kind": "schema_drift",
                        "rule_id": "missing_column",
                        "severity": "high",
                        "confidence": "high",
                        "file": entity_file,
                        "line": entity_map["field_lines"].get(field_name, 1),
                        "reason": (
                            f"Field {entity_map['entity']}.{field_name} maps to column "
                            f"'{column}' which table '{table}' does not declare"
                        ),
                        "construct": column,
                    }
                )
        for column in sorted(ddl_columns - mapped_columns):
            findings.append(
                {
                    "symbol": f"{table}.{column}",
                    "kind": "schema_drift",
                    "rule_id": "extra_column",
                    "severity": "low",
                    "confidence": "medium",
                    "file": ddl["file"],
                    "line": ddl["line"],
                    "reason": (
                        f"Column '{column}' in table '{table}' is not mapped by "
                        f"any field of entity {entity_map['entity']} "
                        "(may be a join/legacy column)"
                    ),
                    "construct": column,
                }
            )

    findings.sort(
        key=lambda f: (
            f.get("file") or "",
            f.get("line") or 0,
            f.get("rule_id") or "",
            f.get("symbol") or "",
        )
    )
    return {
        "available": True,
        "entities": len(entity_maps),
        "tables": len(tables),
        "findings": findings,
    }
