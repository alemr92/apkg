# APP-03: build the frozen Python sidecar Tauri expects as externalBin.
# Output: src-tauri/binaries/apkg-sidecar-<target-triple>.exe
# Requires: python (with project deps) + pyinstaller in the same env.
$ErrorActionPreference = "Continue"

$repoRoot = Split-Path -Parent $PSScriptRoot
$triple = "x86_64-pc-windows-msvc"
$binariesDir = Join-Path $repoRoot "src-tauri\binaries"
$distDir = Join-Path $repoRoot "src-tauri\sidecar-dist"
$buildDir = Join-Path $repoRoot "src-tauri\sidecar-build"
$entry = Join-Path $repoRoot "src-tauri\sidecar_main.py"

New-Item -ItemType Directory -Force -Path $binariesDir | Out-Null

python -m PyInstaller `
  --noconfirm `
  --clean `
  --onefile `
  --name apkg-sidecar `
  --distpath $distDir `
  --workpath $buildDir `
  --collect-submodules apkg `
  --collect-submodules uvicorn `
  --hidden-import apkg.server.app `
  $entry

if ($LASTEXITCODE -ne 0) { throw "PyInstaller failed with exit code $LASTEXITCODE" }

$built = Join-Path $distDir "apkg-sidecar.exe"
if (-not (Test-Path -LiteralPath $built)) { throw "PyInstaller did not produce $built" }
$target = Join-Path $binariesDir "apkg-sidecar-$triple.exe"
Copy-Item -LiteralPath $built -Destination $target -Force
Write-Host "Sidecar ready: $target"
