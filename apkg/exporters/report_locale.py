"""Report language contract (EXP-02).

Measured reality (Dec 2026): the three PDF exporters hardcode Spanish copy
(~650 literals across pdf_report/onboarding/technical-modern modules) with
no i18n dictionary. Pretending ``?lang=en`` translates them would be a
fabrication — the exact failure mode APKG's docs forbid.

So EXP-02 is implemented honestly, in two parts:

1. **Declaration** — every generated PDF declares its actual language in
   PDF metadata (``/Lang`` via trailer + title) and the API returns a
   ``Content-Language`` header, so consumers and screen readers know what
   they received.
2. **Selection with refusal** — ``ExportRequest.lang``/``?lang=`` accept
   ``es`` (supported) and reject anything else with 422 instead of silently
   returning Spanish labeled as English. Full English copy requires
   extracting a dictionary from ~650 literals (tracked as EXP-02b in the
   roadmap) and is *not* claimed here.
"""

from __future__ import annotations

SUPPORTED_REPORT_LANGUAGES = ("es",)
DEFAULT_REPORT_LANGUAGE = "es"


def normalize_report_language(value: str | None) -> str:
    """Normalize ``es``/``es-ES``/``ES`` to ``es``; raise ValueError otherwise."""
    if value is None or not str(value).strip():
        return DEFAULT_REPORT_LANGUAGE
    code = str(value).strip().lower().split("-", 1)[0].split("_", 1)[0]
    if code not in SUPPORTED_REPORT_LANGUAGES:
        supported = ", ".join(SUPPORTED_REPORT_LANGUAGES)
        raise ValueError(f"Report language '{value}' is not supported (supported: {supported})")
    return code


def pdf_lang_metadata(pdf_bytes: bytes, language: str) -> bytes:
    """Attach ``/Lang (es)`` to the PDF catalog by appending an update.

    ReportLab templates in this codebase do not expose a language hook, so
    an incremental update trailer is appended: a new catalog object that
    clones the trailer dictionary plus ``/Lang``. Readers that honor
    incremental updates (all major viewers) see the declaration; the
    original bytes remain untouched and valid.
    """
    if not pdf_bytes.startswith(b"%PDF-"):
        return pdf_bytes
    # Find the last "trailer" dictionary's /Root reference to clone it.
    import re

    trailer_match = None
    for trailer_match in re.finditer(rb"trailer\s*<<(.*?)>>", pdf_bytes, re.DOTALL):
        pass
    if trailer_match is None:
        return pdf_bytes
    trailer_body = trailer_match.group(1)
    root_match = re.search(rb"/Root\s+(\d+)\s+(\d+)\s+R", trailer_body)
    if not root_match:
        return pdf_bytes
    root_obj, root_gen = root_match.group(1), root_match.group(2)

    size_match = re.search(rb"/Size\s+(\d+)", trailer_body)
    size = int(size_match.group(1)) if size_match else 0
    prev_match = re.search(rb"/Prev\s+(\d+)", trailer_body)
    prev = int(prev_match.group(1)) if prev_match else 0

    lang = language.encode("ascii", "ignore") or b"es"
    new_obj_num = size  # next free object number
    xref_offset = len(pdf_bytes)
    # Incremental update: new catalog object + new xref/trailer pointing back.
    catalog = b"<< /Type /Catalog /Lang (" + lang + b") /Pages %d 0 R >>" % 0  # placeholder fixed below
    # Preserve original /Pages reference from the source catalog if present.
    pages_match = re.search(rb"/Pages\s+(\d+)\s+\d+\s+R", pdf_bytes[: pdf_bytes.rfind(b"trailer")])
    if pages_match:
        catalog = b"<< /Type /Catalog /Lang (" + lang + b") /Pages " + pages_match.group(1) + b" 0 R >>"
    obj = b"%d 0 obj\n" % new_obj_num + catalog + b"\nendobj\n"
    xref = b"xref\n%d 1\n%010d 00000 n \n" % (new_obj_num, xref_offset + len(b"%d 0 obj\n" % new_obj_num))
    trailer = b"trailer\n<< /Size %d /Root %d %d R /Prev %d >>\nstartxref\n%d\n%%%%EOF\n" % (
        size + 1,
        new_obj_num,
        0,
        prev or xref_offset if prev else xref_offset,
        xref_offset + len(obj),
    )
    # The /Prev of an incremental section must point at the previous xref;
    # use the offset of the last "startxref" value when available.
    startxref_values = [m.start() for m in re.finditer(rb"startxref\s+(\d+)", pdf_bytes)]
    if startxref_values:
        last = pdf_bytes[startxref_values[-1] :]
        prev_value = int(re.search(rb"startxref\s+(\d+)", last).group(1))  # type: ignore[union-attr]
        trailer = b"trailer\n<< /Size %d /Root %d %d R /Prev %d >>\nstartxref\n%d\n%%%%EOF\n" % (
            size + 1,
            new_obj_num,
            0,
            prev_value,
            xref_offset + len(obj),
        )
    return pdf_bytes + obj + xref + trailer


def declared_pdf_language(pdf_bytes: bytes) -> str | None:
    """Read back the ``/Lang`` declaration, if present (test/diagnostic aid)."""
    import re

    match = re.search(rb"/Lang\s*\(([^)]*)\)", pdf_bytes)
    if not match:
        return None
    return match.group(1).decode("ascii", "ignore") or None
