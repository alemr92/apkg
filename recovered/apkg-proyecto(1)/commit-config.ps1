# Git Commit Configuration for APKG

# This file provides quick aliases and templates for common commit types.
# Source this file or add these to your shell profile.

# =============================================================================
# PowerShell Aliases (Add to $PROFILE)
# =============================================================================

# Auto-commit wrapper
function acm {
    python scripts/auto-commit.py @args
}

# Quick commit types
function feat { python scripts/auto-commit.py -t feat -m $args[0] }
function fix { python scripts/auto-commit.py -t fix -m $args[0] }
function docs { python scripts/auto-commit.py -t docs -m $args[0] }
function style { python scripts/auto-commit.py -t style -m $args[0] }
function refactor { python scripts/auto-commit.py -t refactor -m $args[0] }
function perf { python scripts/auto-commit.py -t perf -m $args[0] }
function test { python scripts/auto-commit.py -t test -m $args[0] }
function ci { python scripts/auto-commit.py -t ci -m $args[0] }
function chore { python scripts/auto-commit.py -t chore -m $args[0] }

# Usage examples:
# feat "add radar charts"
# fix "handle null values" 
# docs "update CI guide"

# =============================================================================
# Bash/Zsh Aliases (Add to .bashrc or .zshrc)
# =============================================================================

# alias acm='python scripts/auto-commit.py'
# alias feat='python scripts/auto-commit.py -t feat -m'
# alias fix='python scripts/auto-commit.py -t fix -m'
# alias docs='python scripts/auto-commit.py -t docs -m'
# alias style='python scripts/auto-commit.py -t style -m'
# alias refactor='python scripts/auto-commit.py -t refactor -m'
# alias perf='python scripts/auto-commit.py -t perf -m'
# alias test='python scripts/auto-commit.py -t test -m'
# alias ci='python scripts/auto-commit.py -t ci -m'
# alias chore='python scripts/auto-commit.py -t chore -m'

# Usage examples:
# feat "add radar charts"
# fix "handle null values"
# docs "update CI guide"

# =============================================================================
# Windows Batch Files (Create in project root or add to PATH)
# =============================================================================

# File: acm.bat
# @echo off
# python scripts/auto-commit.py %*

# File: feat.bat
# @echo off
# python scripts/auto-commit.py -t feat -m %*

# File: fix.bat
# @echo off
# python scripts/auto-commit.py -t fix -m %*

# Usage examples:
# acm -t feat -m "add radar charts"
# feat "add radar charts"
# fix "handle null values"

# =============================================================================
# Common Scopes (for -s flag)
# =============================================================================

# Backend:
#   - parser      (Java/Python parsers)
#   - analyzer    (Analysis logic)
#   - exporter    (PDF/JSON/HTML exporters)
#   - api         (FastAPI endpoints)
#   - model       (Data models)
#   - pipeline    (Analysis pipeline)

# Frontend:
#   - ui          (React components)
#   - dashboard   (Dashboard pages)
#   - graph       (React Flow graphs)
#   - search      (Search functionality)

# Infrastructure:
#   - ci          (CI/CD workflows)
#   - build       (Build system)
#   - docker      (Docker configs)
#   - docs        (Documentation)
#   - test        (Testing)

# Examples with scopes:
# python scripts/auto-commit.py -t feat -m "add radar charts" -s exporter
# python scripts/auto-commit.py -t fix -m "handle nulls" -s parser
# python scripts/auto-commit.py -t docs -m "update guide" -s ci

# =============================================================================
# Conventional Commit Templates
# =============================================================================

# Basic feature:
#   python scripts/auto-commit.py -t feat -m "<description>"

# Bug fix:
#   python scripts/auto-commit.py -t fix -m "<description>"

# Feature with scope:
#   python scripts/auto-commit.py -t feat -m "<description>" -s <scope>

# Breaking change:
#   python scripts/auto-commit.py -t feat -m "<description>" --breaking

# Documentation:
#   python scripts/auto-commit.py -t docs -m "<description>"

# Tests:
#   python scripts/auto-commit.py -t test -m "<description>"

# Specific files only:
#   python scripts/auto-commit.py -t feat -m "<description>" -f file1.py file2.py

# Skip changelog:
#   python scripts/auto-commit.py -t chore -m "<description>" --no-changelog

# Dry run (preview):
#   python scripts/auto-commit.py -t feat -m "<description>" --dry-run
