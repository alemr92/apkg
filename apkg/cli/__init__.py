from __future__ import annotations

from pathlib import Path

import click

from apkg.pipeline import run_analyze


@click.group()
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
def analyze(path: Path, out: Path) -> None:
    """Run the APKG analysis pipeline and export knowledge artifacts."""

    def progress(msg: str) -> None:
        click.echo(msg)

    try:
        run_analyze(path, out, progress=progress)
    except FileNotFoundError as e:
        click.echo(f"Error: {e}", err=True)
        raise SystemExit(1) from e
    except Exception as e:
        click.echo(f"Error: {e}", err=True)
        raise SystemExit(1) from e

    raise SystemExit(0)


def main() -> None:
    cli()


__all__ = ["cli", "main"]
