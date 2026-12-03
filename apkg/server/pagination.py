"""Standard pagination, filtering, and sorting helpers for list endpoints (BE-03)."""
from __future__ import annotations

from typing import Any, Callable, Iterable, TypeVar

T = TypeVar("T")


def apply_list_query(
    items: Iterable[T],
    *,
    limit: int = 100,
    offset: int = 0,
    sort: str | None = None,
    q: str | None = None,
    getter: Callable[[T, str], Any] | None = None,
    search_fields: tuple[str, ...] = ("name", "title", "id", "path"),
) -> list[T]:
    """Filter by ``q``, sort by ``sort`` (prefix ``-`` for desc), and slice ``[offset:offset+limit]``."""
    read_field = getter or (
        lambda item, key: item.get(key) if isinstance(item, dict) else getattr(item, key, None)
    )

    result = list(items)
    if q and q.strip():
        needle = q.strip().lower()
        result = [
            item
            for item in result
            if any(
                needle in str(read_field(item, field) or "").lower()
                for field in search_fields
            )
        ]

    if sort and sort.strip():
        reverse = sort.startswith("-")
        key_name = sort.lstrip("-+")
        result.sort(
            key=lambda item: (read_field(item, key_name) is None, str(read_field(item, key_name) or "").lower()),
            reverse=reverse,
        )

    safe_offset = max(0, int(offset))
    safe_limit = max(1, min(int(limit), 1000))
    return result[safe_offset : safe_offset + safe_limit]
