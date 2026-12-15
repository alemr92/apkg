"""Validate a generated PDF against PDF/UA-1 with veraPDF (PDF27-07).

Reproducible path that works without the IzPack installer (which this
environment denies): unpack the CLI+GUI packs from the official
installer zip, register the Greenfield foundry programmatically, and
run ``org.verapdf.cli.VeraPdfCli --flavour ua1`` with JDK 21.

Usage:
    python scripts/validate_pdf_ua.py path/to/report.pdf

Env overrides:
    APKG_VERAPDF_JAR      CLI jar built from the packs (default: temp dir)
    APKG_VERAPDF_HOME     fully installed veraPDF dir (uses its launcher)
    APKG_JAVA_HOME        JDK home (default: Eclipse Temurin 21 install)
"""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

JAVA_CANDIDATES = [
    os.environ.get("APKG_JAVA_HOME", ""),
    r"C:\Program Files\Eclipse Adoptium\jdk-21.0.13.10002-hotspot",
]
TEMP = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "Temp" / "opencode"


def _java() -> str:
    for home in JAVA_CANDIDATES:
        if home and (Path(home) / "bin" / "java.exe").exists():
            return str(Path(home) / "bin" / "java.exe")
    return "java"


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__)
        return 2
    pdf = Path(argv[1]).resolve()
    if not pdf.exists():
        print(f"PDF not found: {pdf}")
        return 2

    installed = os.environ.get("APKG_VERAPDF_HOME", "")
    java = _java()
    env = dict(os.environ)
    env["JAVA_TOOL_OPTIONS"] = env.get("JAVA_TOOL_OPTIONS", "-Xmx384m -Xms32m")

    if installed and (Path(installed) / "verapdf" ).exists():
        cmd = [java, "-jar", str(Path(installed) / "verapdf.jar"),
               "--flavour", "ua1", "--format", "json", str(pdf)]
    else:
        cli_jar = Path(os.environ.get("APKG_VERAPDF_JAR", str(TEMP / "verapdf-cli.jar")))
        gui_contents = TEMP / "verapdf-gui-contents"
        runner_cp = TEMP / "verapdf-run"
        if not (cli_jar.exists() and gui_contents.exists() and runner_cp.exists()):
            print(
                "veraPDF packs not prepared. Expected (see roadmap PDF27-07):\n"
                f"  {cli_jar}\n  {gui_contents}\n  {runner_cp} (VeraRunner launcher)\n"
                "Download https://downloads.verapdf.org/rel/verapdf-installer.zip, "
                "unpack its CLI+GUI packs, compile VeraRunner (initialise() + VeraPdfCli.main)."
            )
            return 2
        classpath = ";".join(str(p) for p in (runner_cp, cli_jar, gui_contents))
        cmd = [java, "-cp", classpath, "VeraRunner",
               "--flavour", "ua1", "--format", "json", str(pdf)]

    print("Running:", " ".join(cmd), file=sys.stderr)
    proc = subprocess.run(cmd, capture_output=True, env=env)
    sys.stdout.buffer.write(proc.stdout)
    sys.stderr.buffer.write(proc.stderr)
    return proc.returncode


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
