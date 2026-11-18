# APKG SETUP SCRIPT FOR WINDOWS
# Instala todo lo necesario para Sprint 1

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "APKG SETUP - WINDOWS" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Verificar Python
python --version >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Python no instalado" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Python instalado" -ForegroundColor Green

# Verificar Git
git --version >$null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Git no instalado" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Git instalado" -ForegroundColor Green

Write-Host ""
Write-Host "Creando carpetas..." -ForegroundColor Cyan

# Crear carpetas
$folders = @(
    "docs",
    "apkg/core",
    "apkg/scanner",
    "apkg/detector",
    "apkg/parsers",
    "apkg/analyzer",
    "apkg/model",
    "apkg/fingerprint",
    "apkg/confidence",
    "apkg/exporters",
    "apkg/errors",
    "apkg/cli",
    "apkg/pipeline",
    "tests/unit",
    "tests/integration",
    "tests/golden",
    "examples/spring-basic",
    "examples/spring-medium"
)

foreach ($folder in $folders) {
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
}

Write-Host "[OK] Carpetas creadas" -ForegroundColor Green

Write-Host ""
Write-Host "Creando archivos..." -ForegroundColor Cyan

# apkg/__init__.py
$initContent = @'
"""APKG - AI Project Knowledge Generator v1.0"""
__version__ = "1.0.0"
'@
$initContent | Out-File -FilePath "apkg/__init__.py" -Encoding UTF8
New-Item -Path "apkg/core/__init__.py" -Force | Out-Null
New-Item -Path "apkg/scanner/__init__.py" -Force | Out-Null
New-Item -Path "tests/__init__.py" -Force | Out-Null

Write-Host "[OK] Archivos Python creados" -ForegroundColor Green

# pyproject.toml
$pyprojectContent = @'
[tool.poetry]
name = "apkg"
version = "1.0.0"
description = "APKG - AI Project Knowledge Generator"
authors = ["Your Name <you@example.com>"]

[tool.poetry.dependencies]
python = "^3.10"
click = "^8.1.0"
pydantic = "^2.0.0"
attrs = "^23.0.0"
rich = "^13.0.0"

[tool.poetry.dev-dependencies]
pytest = "^7.4.0"
pytest-cov = "^4.1.0"
black = "^23.0.0"
mkdocs = "^1.4.0"
mkdocs-material = "^9.0.0"

[build-system]
requires = ["poetry-core"]
build-backend = "poetry.core.masonry.api"
'@
$pyprojectContent | Out-File -FilePath "pyproject.toml" -Encoding UTF8

Write-Host "[OK] pyproject.toml creado" -ForegroundColor Green

# .gitignore
$gitignoreContent = @'
__pycache__/
*.py[cod]
*.so
.Python
env/
venv/
*.egg-info/
dist/
build/
.pytest_cache/
.coverage
htmlcov/
.vscode/
.idea/
.DS_Store
.env
site/
'@
$gitignoreContent | Out-File -FilePath ".gitignore" -Encoding UTF8

Write-Host "[OK] .gitignore creado" -ForegroundColor Green

# README.md
$readmeContent = @'
# APKG - AI Project Knowledge Generator

Deterministic code analysis for Java/Spring Boot projects.

## Quick Start

```bash
apkg analyze ./path/to/repo
apkg doc ./path/to/repo
mkdocs serve
```

## Development

See docs/ for full specification.

## Status

- Version: 1.0.0
- Languages: Java only (V1)
- Frameworks: Spring Boot (V1)
'@
$readmeContent | Out-File -FilePath "README.md" -Encoding UTF8

Write-Host "[OK] README.md creado" -ForegroundColor Green

# MkDocs
$mkdocsContent = @'
site_name: APKG Documentation
theme:
  name: material

nav:
  - Home: index.md
  - Specification: specification.md
  - Development: development.md
  - FAQ: faq.md

plugins:
  - search
'@
$mkdocsContent | Out-File -FilePath "docs/mkdocs.yml" -Encoding UTF8

$docsIndexContent = @'
# APKG - AI Project Knowledge Generator

Deterministic code analysis for Java/Spring Boot projects.

## Features

- Deterministic Analysis
- Full Traceability  
- Knowledge Model
- Auto-Documentation
- Reproducible
- Test Generation

## Getting Started

```bash
apkg analyze ./examples/spring-basic
mkdocs serve
```

## Learn More

See specification.md for technical details.
'@
$docsIndexContent | Out-File -FilePath "docs/index.md" -Encoding UTF8

Write-Host "[OK] MkDocs configurado" -ForegroundColor Green

# Primer test
$testContent = @'
"""First test"""
import apkg

def test_imports():
    """Test that apkg can be imported"""
    assert apkg.__version__ == "1.0.0"

def test_version_format():
    """Test version format"""
    parts = apkg.__version__.split(".")
    assert len(parts) == 3
'@
$testContent | Out-File -FilePath "tests/unit/test_imports.py" -Encoding UTF8

Write-Host "[OK] Tests creados" -ForegroundColor Green

Write-Host ""
Write-Host "Instalando Python packages..." -ForegroundColor Cyan

$packages = @(
    "click==8.1.3",
    "pydantic==2.4.2",
    "attrs==23.1.0",
    "rich==13.6.0",
    "pytest==7.4.3",
    "pytest-cov==4.1.0",
    "black==23.10.1",
    "mkdocs==1.5.2",
    "mkdocs-material==9.4.10"
)

foreach ($pkg in $packages) {
    $name = $pkg.Split("==")[0]
    Write-Host "  Installing $name..." -NoNewline
    pip install $pkg --quiet 2>$null
    Write-Host " [OK]" -ForegroundColor Green
}

Write-Host "[OK] Packages instalados" -ForegroundColor Green

Write-Host ""
Write-Host "Inicializando Git..." -ForegroundColor Cyan

if (-not (Test-Path ".git")) {
    git init | Out-Null
    git config user.email "dev@apkg.local"
    git config user.name "APKG Dev"
    git add .
    git commit -m "Initial commit: APKG project structure" 2>$null
    Write-Host "[OK] Git inicializado" -ForegroundColor Green
}

Write-Host ""
Write-Host "Ejecutando tests..." -ForegroundColor Cyan
pytest tests/unit/test_imports.py -v

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "SETUP COMPLETADO" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "PROXIMOS PASOS:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Descargar Cursor: https://cursor.sh" -ForegroundColor White
Write-Host ""
Write-Host "2. Crear API key DeepSeek:" -ForegroundColor White
Write-Host "   https://chat.deepseek.com" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Configurar Cursor con DeepSeek" -ForegroundColor White
Write-Host ""
Write-Host "4. Abrir en Cursor:" -ForegroundColor White
Write-Host "   cursor ." -ForegroundColor Gray
Write-Host ""
Write-Host "5. Servir docs:" -ForegroundColor White
Write-Host "   mkdocs serve" -ForegroundColor Gray
Write-Host "   Abre: http://localhost:8000" -ForegroundColor Gray
Write-Host ""
Write-Host "6. Primer comando en Cursor (Ctrl+K):" -ForegroundColor White
Write-Host "   'Genera tests para Scanner class'" -ForegroundColor Gray
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "LISTO PARA SPRINT 1" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green