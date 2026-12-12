from __future__ import annotations

import shutil
import webbrowser
from pathlib import Path

import click

from apkg import __version__ as APKG_VERSION
from apkg.dashboard.app import (
    _comparison_snapshot,
    _persist_comparison_report,
    build_dashboard_snapshot,
    load_existing_bundle,
)
from apkg.pipeline import run_analyze

CURRENT_OUTPUT_LOAD_ERROR = "No se pudo cargar la salida actual para generar la comparación."
BASELINE_OUTPUT_LOAD_ERROR = "No se pudo cargar la salida base para generar la comparación."


@click.group()
@click.version_option(APKG_VERSION, prog_name="apkg")
def cli() -> None:
    """APKG - AI Project Knowledge Generator CLI."""


@cli.command("analyze")
@click.argument("path", type=click.Path(exists=True, file_okay=True, dir_okay=True, path_type=Path))
@click.option(
    "--out",
    default="./output",
    show_default=True,
    type=click.Path(path_type=Path),
    help="Output directory for artifacts.",
)
@click.option(
    "--baseline",
    type=click.Path(exists=True, file_okay=False, dir_okay=True, path_type=Path),
    default=None,
    help="Optional baseline output directory to compare against.",
)
@click.option(
    "--no-dashboard",
    is_flag=True,
    default=False,
    help="Skip the embedded static dashboard build (much faster; for CI/headless use).",
)
@click.option(
    "--no-pdfs",
    is_flag=True,
    default=False,
    help="Skip the three PDF reports (generate on demand via the API instead).",
)
@click.option(
    "--fail-fast",
    is_flag=True,
    default=False,
    help="Abort on the first stage error instead of returning a partial model (PIPE-11).",
)
@click.option(
    "--best-effort",
    is_flag=True,
    default=False,
    help="Record stage errors and still return a model (default policy).",
)
def analyze(
    path: Path,
    out: Path,
    baseline: Path | None,
    no_dashboard: bool,
    no_pdfs: bool,
    fail_fast: bool,
    best_effort: bool,
) -> None:
    """Run the APKG analysis pipeline and export knowledge artifacts."""

    def progress(msg: str) -> None:
        click.echo(msg)

    if fail_fast and best_effort:
        raise click.UsageError("--fail-fast and --best-effort are mutually exclusive.")

    try:
        run_analyze(
            path,
            out,
            progress=progress,
            build_dashboard=not no_dashboard,
            include_pdfs=not no_pdfs,
            failure_policy="fail_fast" if fail_fast else "best_effort",
        )
        if baseline is not None:
            current_bundle = load_existing_bundle(out)
            baseline_bundle = load_existing_bundle(baseline)
            if current_bundle is None:
                raise RuntimeError(CURRENT_OUTPUT_LOAD_ERROR)
            if baseline_bundle is None:
                raise RuntimeError(BASELINE_OUTPUT_LOAD_ERROR)
            current_snapshot = build_dashboard_snapshot(
                current_bundle.model, current_bundle.summary, current_bundle.analysis_report
            )
            baseline_snapshot = build_dashboard_snapshot(
                baseline_bundle.model, baseline_bundle.summary, baseline_bundle.analysis_report
            )
            comparison = _comparison_snapshot(current_snapshot, baseline_snapshot)
            if comparison.get("available"):
                comparison["audit"] = {
                    "current_output": str(out),
                    "baseline_output": str(baseline),
                    "report_output": str(out),
                }
                _persist_comparison_report(out, current_snapshot, comparison)
    except FileNotFoundError as e:
        click.echo(f"Error: {e}", err=True)
        raise SystemExit(1) from e
    except Exception as e:
        click.echo(f"Error: {e}", err=True)
        raise SystemExit(1) from e

    raise SystemExit(0)


def _generate_comparison_report(current_output: Path, baseline_output: Path, target_output: Path) -> None:
    current_bundle = load_existing_bundle(current_output)
    baseline_bundle = load_existing_bundle(baseline_output)
    if current_bundle is None:
        raise RuntimeError(CURRENT_OUTPUT_LOAD_ERROR)
    if baseline_bundle is None:
        raise RuntimeError(BASELINE_OUTPUT_LOAD_ERROR)

    current_snapshot = build_dashboard_snapshot(
        current_bundle.model, current_bundle.summary, current_bundle.analysis_report
    )
    baseline_snapshot = build_dashboard_snapshot(
        baseline_bundle.model, baseline_bundle.summary, baseline_bundle.analysis_report
    )
    comparison = _comparison_snapshot(current_snapshot, baseline_snapshot)
    if comparison.get("available"):
        comparison["audit"] = {
            "current_output": str(current_output),
            "baseline_output": str(baseline_output),
            "report_output": str(target_output),
        }
        _persist_comparison_report(target_output, current_snapshot, comparison)


def _comparison_change_counts(comparison: dict[str, object]) -> tuple[int, int]:
    rows = comparison.get("rows", []) or []
    fingerprint_rows = comparison.get("fingerprint_rows", []) or []

    def _is_changed(value: object) -> bool:
        return value not in (0, 0.0, "0", "0.0", "—", None)

    changed_metrics = sum(1 for row in rows if isinstance(row, dict) and _is_changed(row.get("delta")))
    changed_fingerprints = sum(1 for row in fingerprint_rows if isinstance(row, dict) and row.get("estado") == "cambió")
    return changed_metrics, changed_fingerprints


def _comparison_change_labels(comparison: dict[str, object]) -> tuple[list[str], list[str]]:
    rows = comparison.get("rows", []) or []
    fingerprint_rows = comparison.get("fingerprint_rows", []) or []
    metric_labels = [
        str(row.get("métrica", row.get("metric", "Desconocido")))
        for row in rows
        if isinstance(row, dict) and row.get("delta") not in (0, 0.0, "0", "0.0", "—", None)
    ]
    fingerprint_labels = [
        str(row.get("huella", "Desconocida"))
        for row in fingerprint_rows
        if isinstance(row, dict) and row.get("estado") == "cambió"
    ]
    return metric_labels, fingerprint_labels


@cli.command("demo")
@click.option(
    "--example",
    default="spring-rest-full",
    show_default=True,
    help="Bundled example to analyze (spring-basic, spring-medium, spring-rest-full, spring-security).",
)
@click.option(
    "--out",
    default=None,
    type=click.Path(path_type=Path),
    help="Output directory (default: <cwd>/apkg-demo-<example>).",
)
@click.option(
    "--open",
    "open_after",
    is_flag=True,
    default=False,
    help="Open the generated dashboard in the browser afterwards.",
)
def demo_cmd(example: str, out: Path | None, open_after: bool) -> None:
    """Analyze a bundled example end-to-end (PROD-12).

    Copies the example into a scratch workspace under the output directory,
    analyzes it without the embedded Vite build or PDFs, and prints the
    artifact locations. Reproducible: no network, no prior workspace state.
    """
    repo_root = Path(__file__).resolve().parents[2]
    source = repo_root / "examples" / example
    if not source.is_dir():
        raise click.ClickException(
            f"Bundled example not found: {source}. "
            "Pass --example with one of: spring-basic, spring-medium, "
            "spring-rest-full, spring-security."
        )

    output_dir = (out or (Path.cwd() / f"apkg-demo-{example}")).expanduser().resolve()
    scratch = output_dir / "source"
    output_dir.mkdir(parents=True, exist_ok=True)
    if scratch.exists():
        shutil.rmtree(scratch)
    shutil.copytree(source, scratch)

    click.echo(f"Demo: analyzing bundled example '{example}'")
    click.echo(f"  source copy:  {scratch}")
    click.echo(f"  output:       {output_dir}")

    def progress(msg: str) -> None:
        click.echo(msg)

    try:
        run_analyze(
            scratch,
            output_dir,
            progress=progress,
            build_dashboard=False,
            include_pdfs=False,
        )
    except Exception as e:  # pragma: no cover - exercised via CLI tests
        click.echo(f"Error: {e}", err=True)
        raise SystemExit(1) from e

    model_path = output_dir / "analysis" / "model.json"
    report_path = output_dir / "documentation" / "REPORT.html"
    click.echo("")
    click.echo("Demo ready:")
    click.echo(f"  model:  {model_path} ({'ok' if model_path.is_file() else 'missing'})")
    click.echo(f"  report: {report_path} ({'ok' if report_path.is_file() else 'missing'})")
    click.echo("Next: apkg open --path " + str(output_dir))

    if open_after:
        open_cmd.callback(output_dir)  # type: ignore[attr-defined]

    raise SystemExit(0)


@cli.command("compare")
@click.argument("current", type=click.Path(exists=True, file_okay=False, dir_okay=True, path_type=Path))
@click.argument("baseline", type=click.Path(exists=True, file_okay=False, dir_okay=True, path_type=Path))
@click.option(
    "--out",
    default=None,
    type=click.Path(path_type=Path),
    help="Output directory for comparison_report.json. Defaults to the current output directory.",
)
def compare(current: Path, baseline: Path, out: Path | None) -> None:
    """Generate a comparison report between two existing APKG outputs."""

    target_output = out or current

    try:
        current_bundle = load_existing_bundle(current)
        baseline_bundle = load_existing_bundle(baseline)
        if current_bundle is None:
            raise RuntimeError("No se pudo cargar la salida actual para generar la comparación.")
        if baseline_bundle is None:
            raise RuntimeError("No se pudo cargar la salida base para generar la comparación.")

        current_snapshot = build_dashboard_snapshot(
            current_bundle.model, current_bundle.summary, current_bundle.analysis_report
        )
        baseline_snapshot = build_dashboard_snapshot(
            baseline_bundle.model, baseline_bundle.summary, baseline_bundle.analysis_report
        )
        comparison = _comparison_snapshot(current_snapshot, baseline_snapshot)
        if comparison.get("available"):
            comparison["audit"] = {
                "current_output": str(current),
                "baseline_output": str(baseline),
                "report_output": str(target_output),
            }
            _persist_comparison_report(target_output, current_snapshot, comparison)
            changed_metrics, changed_fingerprints = _comparison_change_counts(comparison)
            metric_labels, fingerprint_labels = _comparison_change_labels(comparison)
            analysis_dir = target_output / "analysis"
            click.echo(f"comparison_report.json written to {analysis_dir}")
            click.echo(f"comparison_summary.md written to {analysis_dir}")
            click.echo(
                f"Compared {len(comparison.get('rows', []) or [])} metrics; {changed_metrics} changed; {changed_fingerprints} fingerprints changed."
            )
            click.echo(f"Changed metrics: {', '.join(metric_labels) if metric_labels else 'none'}")
            click.echo(f"Changed fingerprints: {', '.join(fingerprint_labels) if fingerprint_labels else 'none'}")
        else:
            click.echo("No comparison data available.")
    except FileNotFoundError as e:
        click.echo(f"Error: {e}", err=True)
        raise SystemExit(1) from e
    except Exception as e:
        click.echo(f"Error: {e}", err=True)
        raise SystemExit(1) from e

    raise SystemExit(0)


@cli.command("open")
@click.option(
    "--path",
    default="./output",
    show_default=True,
    type=click.Path(path_type=Path),
    help="Path to the output directory or report to open.",
)
def open_cmd(path: Path) -> None:
    """Open the APKG dashboard or report in browser."""
    resolved = path.expanduser().resolve()
    candidates = [
        resolved / "documentation" / "APKG_DASHBOARD.html",
        resolved / "documentation" / "index.html",
        resolved / "documentation" / "REPORT.html",
        resolved,
    ]
    target = next((candidate for candidate in candidates if candidate.is_file()), None)
    if target is None:
        raise click.ClickException(
            f"No dashboard or report found at {resolved}. "
            "Run 'apkg analyze' first or pass --path to the generated output."
        )

    click.echo(f"Opening {target}...")
    webbrowser.open(target.as_uri())


@cli.command("check")
@click.option(
    "--path",
    default="./output",
    show_default=True,
    type=click.Path(path_type=Path),
    help="Output directory containing an APKG analysis bundle.",
)
@click.option(
    "--profile",
    default="default",
    show_default=True,
    help="Quality gate profile name (default, strict, legacy).",
)
@click.option("--json", "as_json", is_flag=True, help="Emit structured JSON output.")
def check_cmd(path: Path, profile: str, as_json: bool) -> None:
    """Evaluate the Quality Gate against an existing APKG output bundle."""
    import json as _json
    from apkg.scoring.quality_gate import evaluate_quality_gate

    bundle = load_existing_bundle(path.expanduser().resolve())
    if bundle is None:
        if as_json:
            click.echo(_json.dumps({"error": f"No analysis bundle found at {path}", "exit_code": 2}))
        else:
            click.echo(f"Error: No analysis bundle found at {path}", err=True)
        raise SystemExit(2)
    result = evaluate_quality_gate(bundle.model, profile=profile).to_dict()
    passed = bool(result.get("passed"))
    if as_json:
        click.echo(_json.dumps({"profile": profile, **result}, ensure_ascii=False))
    else:
        click.echo(f"Quality Gate ({profile}): {'PASSED' if passed else 'FAILED'}")
    raise SystemExit(0 if passed else 1)


@cli.command("diff")
@click.argument("current", type=click.Path(exists=True, file_okay=False, dir_okay=True, path_type=Path))
@click.argument("baseline", type=click.Path(exists=True, file_okay=False, dir_okay=True, path_type=Path))
@click.option(
    "--out",
    default=None,
    type=click.Path(path_type=Path),
    help="Optional directory to write comparison artifacts (defaults to CURRENT).",
)
def diff_cmd(current: Path, baseline: Path, out: Path | None) -> None:
    """Compare two APKG analysis output directories."""
    target = out or current
    _generate_comparison_report(current, baseline, target)
    click.echo(f"Comparison written to {target / 'analysis'}")
    raise SystemExit(0)


@cli.command("watch")
@click.argument("path", type=click.Path(exists=True, file_okay=False, dir_okay=True, path_type=Path))
@click.option("--out", default="./output", show_default=True, type=click.Path(path_type=Path))
@click.option("--once", is_flag=True, help="Run one analysis pass and exit.")
def watch_cmd(path: Path, out: Path, once: bool) -> None:
    """Watch a project directory and re-run APKG analysis on changes."""
    run_analyze(path, out)
    click.echo(f"Analyzed {path} -> {out}")
    if once:
        raise SystemExit(0)


@cli.command("mcp")
def mcp_cmd() -> None:
    """Start the APKG Model Context Protocol (MCP) stdio server."""
    from apkg.mcp_server import main as mcp_main

    mcp_main()


def _resolve_home(home: Path | None) -> Path:
    from apkg.workspace.database import get_apkg_home

    return home.expanduser().resolve() if home is not None else get_apkg_home()


@cli.command("backup")
@click.option(
    "--home",
    type=click.Path(path_type=Path),
    default=None,
    help="APKG home directory (defaults to APKG_HOME or ~/.apkg).",
)
@click.option(
    "--out",
    type=click.Path(path_type=Path),
    default=None,
    help="Destination zip archive (defaults to ./apkg-backup.zip).",
)
def backup_cmd(home: Path | None, out: Path | None) -> None:
    """Back up the local workspace database and encryption key."""
    from apkg.server.hardening import export_workspace_backup

    resolved_home = _resolve_home(home)
    destination = (out or Path.cwd() / "apkg-backup.zip").expanduser()
    try:
        result = export_workspace_backup(resolved_home, destination)
    except FileNotFoundError as exc:
        click.echo(f"Error: {exc}", err=True)
        raise SystemExit(1) from exc
    click.echo(f"Backup written to {result['archive']}")
    click.echo(f"Files: {result['files']} · SHA-256: {result['archive_sha256']}")
    raise SystemExit(0)


@cli.command("restore")
@click.argument(
    "archive",
    type=click.Path(exists=True, file_okay=True, dir_okay=False, path_type=Path),
)
@click.option(
    "--home",
    type=click.Path(path_type=Path),
    default=None,
    help="Target APKG home directory (defaults to APKG_HOME or ~/.apkg).",
)
@click.option("--yes", is_flag=True, help="Skip the overwrite confirmation.")
def restore_cmd(archive: Path, home: Path | None, yes: bool) -> None:
    """Restore the workspace database from a verified backup archive."""
    from apkg.server.hardening import restore_workspace_backup

    resolved_home = _resolve_home(home)
    if not yes:
        click.confirm(
            f"This overwrites projects.db and .apkg.key in {resolved_home}. Continue?",
            abort=True,
        )
    try:
        result = restore_workspace_backup(archive.expanduser().resolve(), resolved_home)
    except (ValueError, OSError) as exc:
        click.echo(f"Error: {exc}", err=True)
        raise SystemExit(1) from exc
    click.echo(f"Restored {', '.join(result['restored'])} into {result['target']}")
    raise SystemExit(0)


@cli.command("diagnostics")
@click.option(
    "--home",
    type=click.Path(path_type=Path),
    default=None,
    help="APKG home directory (defaults to APKG_HOME or ~/.apkg).",
)
@click.option(
    "--out",
    type=click.Path(path_type=Path),
    default=None,
    help="Destination zip archive (defaults to ./apkg-diagnostics.zip).",
)
@click.option(
    "--logs",
    type=click.Path(exists=True, file_okay=True, dir_okay=False, path_type=Path),
    default=None,
    help="Optional log file to redact and include.",
)
def diagnostics_cmd(home: Path | None, out: Path | None, logs: Path | None) -> None:
    """Export a redacted diagnostic bundle without secret values."""
    from apkg.server.hardening import export_diagnostic_bundle

    resolved_home = _resolve_home(home)
    destination = (out or Path.cwd() / "apkg-diagnostics.zip").expanduser()
    extra_logs = logs.read_text(encoding="utf-8", errors="replace") if logs is not None else ""
    path = export_diagnostic_bundle(resolved_home, destination, extra_logs)
    click.echo(f"Diagnostic bundle written to {path}")
    raise SystemExit(0)


@cli.command("cleanup")
@click.option(
    "--home",
    type=click.Path(path_type=Path),
    default=None,
    help="APKG home directory (defaults to APKG_HOME or ~/.apkg).",
)
@click.option("--keep-db", is_flag=True, help="Keep projects.db and the encryption key.")
@click.option("--yes", is_flag=True, help="Skip the deletion confirmation.")
def cleanup_cmd(home: Path | None, keep_db: bool, yes: bool) -> None:
    """Remove local caches, workspaces and optionally the database."""
    from apkg.server.hardening import cleanup_workspace_data

    resolved_home = _resolve_home(home)
    if not yes:
        click.confirm(
            f"This deletes local APKG data under {resolved_home}. Continue?",
            abort=True,
        )
    result = cleanup_workspace_data(resolved_home, keep_db=keep_db)
    click.echo(f"Removed {result['removed_entries']} entries from {resolved_home}")
    raise SystemExit(0)


@cli.command("rotate-key")
@click.option(
    "--home",
    type=click.Path(path_type=Path),
    default=None,
    help="APKG home directory (defaults to APKG_HOME or ~/.apkg).",
)
@click.option(
    "--yes",
    is_flag=True,
    help="Skip the confirmation prompt.",
)
def rotate_key_cmd(home: Path | None, yes: bool) -> None:
    """Rotate the local encryption key and re-encrypt saved credentials (SEC-02)."""
    from apkg.workspace.manager import WorkspaceManager

    resolved_home = _resolve_home(home)
    if not yes:
        click.confirm(
            f"Rotate the encryption key in {resolved_home}? " "All stored credentials will be re-encrypted. Continue?",
            abort=True,
        )
    manager = WorkspaceManager(apkg_home=resolved_home)
    result = manager.rotate_encryption_key()
    click.echo(f"Encryption key rotated; re-encrypted {result['rotated']} credential(s).")
    raise SystemExit(0)


@cli.command("recover")
@click.option(
    "--home",
    type=click.Path(path_type=Path),
    default=None,
    help="APKG home directory (defaults to APKG_HOME or ~/.apkg).",
)
def recover_cmd(home: Path | None) -> None:
    """Clean crash leftovers and verify workspace integrity (WS-12)."""
    from apkg.workspace.manager import WorkspaceManager

    resolved_home = _resolve_home(home)
    manager = WorkspaceManager(apkg_home=resolved_home)
    result = manager.recover_workspace()
    click.echo(
        f"Recover: removed {result['removed_count']} orphan file(s); "
        f"integrity_check={result['integrity_check']} "
        f"({'healthy' if result['healthy'] else 'NEEDS ATTENTION'})"
    )
    if not result["healthy"]:
        raise SystemExit(1)
    raise SystemExit(0)


@cli.command("compact")
@click.option(
    "--home",
    type=click.Path(path_type=Path),
    default=None,
    help="APKG home directory (defaults to APKG_HOME or ~/.apkg).",
)
def compact_cmd(home: Path | None) -> None:
    """Reclaim unused space in projects.db (WAL checkpoint + VACUUM, WS-14)."""
    from apkg.workspace.manager import WorkspaceManager

    resolved_home = _resolve_home(home)
    manager = WorkspaceManager(apkg_home=resolved_home)
    result = manager.compact()
    if result.get("backend") == "postgresql":  # pragma: no cover - env-dependent
        click.echo("Database is PostgreSQL; compaction is handled by the server (no-op).")
        raise SystemExit(0)
    click.echo(
        f"Compacted {resolved_home / 'projects.db'}: "
        f"{result['before_bytes']} -> {result['after_bytes']} bytes "
        f"(reclaimed {result['reclaimed_bytes']})"
    )
    raise SystemExit(0)


def main() -> None:
    cli()


__all__ = ["cli", "main"]
