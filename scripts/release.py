#!/usr/bin/env python3
"""Automated local release preparation (OPS-06).

Pipeline (all local, nothing is published or pushed):

1. verify every artifact declares the same version (check_versions);
2. run the fast contract gate (docs claims, tracked artifacts);
3. build sdist + wheel into ``dist/`` (``python -m build`` when present,
   setuptools fallback otherwise);
4. write ``dist/SHA256SUMS`` over the artifacts;
5. generate ``RELEASE_NOTES.md`` from commits since the previous git tag
   (or the last N commits when no tag exists).

Usage:
    python scripts/release.py [--skip-build] [--since <tag>]
"""

from __future__ import annotations

import argparse
import hashlib
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def _run(cmd: list[str], cwd: Path = ROOT) -> subprocess.CompletedProcess:
    print(f"[release] $ {' '.join(cmd)}")
    return subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True, check=False)


def current_version() -> str:
    from scripts.check_versions import read_versions

    return next(iter(read_versions().values()))


def previous_tag() -> str | None:
    proc = _run(["git", "describe", "--tags", "--abbrev=0"])
    if proc.returncode != 0:
        return None
    tag = proc.stdout.strip()
    return tag or None


def changelog_since(since: str | None, limit: int = 200) -> list[str]:
    ref = f"{since}..HEAD" if since else f"-n {limit}"
    args = ["git", "log", "--pretty=format:%s (%h)", "--date=short"]
    if since:
        args.append(ref)
    else:
        args += ["-n", str(limit)]
    proc = _run(args)
    if proc.returncode != 0:
        return []
    return [line.strip() for line in proc.stdout.splitlines() if line.strip()]


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(64 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def write_checksums(dist_dir: Path) -> Path:
    lines = []
    for artifact in sorted(dist_dir.iterdir()):
        if artifact.is_file() and artifact.name != "SHA256SUMS":
            lines.append(f"{sha256_file(artifact)}  {artifact.name}")
    sums = dist_dir / "SHA256SUMS"
    sums.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return sums


def write_release_notes(version: str, since: str | None, commits: list[str]) -> Path:
    notes = ROOT / "RELEASE_NOTES.md"
    lines = [
        f"# APKG {version}",
        "",
        f"Generated locally by `scripts/release.py`. Commits since `{since or 'start'}`:",
        "",
    ]
    lines.extend(f"- {entry}" for entry in commits)
    lines.append("")
    notes.write_text("\n".join(lines), encoding="utf-8")
    return notes


def build_artifacts(dist_dir: Path) -> bool:
    dist_dir.mkdir(parents=True, exist_ok=True)
    proc = _run([sys.executable, "-m", "build", "--outdir", str(dist_dir)])
    if proc.returncode == 0:
        return True
    # Fallback: setuptools directly (sdist + wheel without build package).
    proc = _run([sys.executable, "setup.py", "sdist", "bdist_wheel", "--dist-dir", str(dist_dir)])
    return proc.returncode == 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Prepare a local APKG release")
    parser.add_argument("--skip-build", action="store_true", help="Skip sdist/wheel build")
    parser.add_argument("--since", default=None, help="Git tag to diff from (default: previous tag)")
    parser.add_argument("--skip-gates", action="store_true", help="Skip fast contract gates")
    args = parser.parse_args(argv)

    version = current_version()
    print(f"[release] version {version}")

    if not args.skip_gates:
        for script in ("check_versions.py", "check_docs_claims.py", "check_tracked_artifacts.py"):
            proc = _run([sys.executable, f"scripts/{script}"])
            if proc.returncode != 0:
                print(proc.stdout[-2000:], file=sys.stderr)
                print(proc.stderr[-2000:], file=sys.stderr)
                print(f"[release] gate failed: {script}", file=sys.stderr)
                return 1

    since = args.since or previous_tag()
    commits = changelog_since(since)
    notes_path = write_release_notes(version, since, commits)
    print(f"[release] notes: {notes_path} ({len(commits)} commits since {since or 'start'})")

    dist_dir = ROOT / "dist"
    if not args.skip_build:
        if not build_artifacts(dist_dir):
            print("[release] build failed", file=sys.stderr)
            return 1
        artifacts = sorted(p.name for p in dist_dir.iterdir() if p.is_file())
        print(f"[release] artifacts: {artifacts}")
    else:
        dist_dir.mkdir(parents=True, exist_ok=True)

    if any(p.is_file() for p in dist_dir.iterdir()):
        sums = write_checksums(dist_dir)
        print(f"[release] checksums: {sums}")

    print(f"[release] ready: v{version} (local only — tag/push manually when ready)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
