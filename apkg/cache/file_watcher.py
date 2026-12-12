"""Backwards-compatible alias — the watcher lives in ``apkg.worker``.

Both modules were byte-identical duplicates; ``apkg.worker.file_watcher``
is the canonical implementation (used by WorkerManager and tests). This
shim keeps ``from apkg.cache.file_watcher import FileWatcher`` working
without maintaining two copies (PIPE-06 dedup).
"""

from __future__ import annotations

from apkg.worker.file_watcher import FileWatcher

__all__ = ["FileWatcher"]
