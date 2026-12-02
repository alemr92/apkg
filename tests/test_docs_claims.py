"""Verify docs/design consistency checker (TR-10)."""
from __future__ import annotations

from scripts.check_docs_claims import check_docs


def test_docs_claims_have_no_broken_links_or_undefined_ids() -> None:
    errors = check_docs()
    assert not errors, f"Documentation claim errors: {errors}"
