"""Frozen sidecar entrypoint for the Tauri desktop shell (APP-01/03).

PyInstaller builds this file into ``apkg-sidecar``. It serves the exact
same FastAPI factory as ``python -m uvicorn`` on a loopback port chosen
by the Rust shell (``--port``), so the desktop app and the dev server
share one engine — the shell never reimplements analysis logic.
"""

from __future__ import annotations

import argparse

import uvicorn


def main() -> None:
    parser = argparse.ArgumentParser(prog="apkg-sidecar")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=4200)
    parser.add_argument("--factory", action="store_true", help="ignored (compat)")
    parser.add_argument("target", nargs="?", default="apkg.server.app:create_app")
    args = parser.parse_args()

    app = None
    if args.target == "apkg.server.app:create_app":
        from apkg.server.app import create_app

        app = create_app()
    if app is None:  # pragma: no cover - defensive
        raise SystemExit(f"unsupported sidecar target: {args.target}")

    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")


if __name__ == "__main__":
    main()
