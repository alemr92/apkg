param(
    [switch]$SoloInstalar,
    [switch]$ForzarInstalacion,
    [switch]$SoloBackend,
    [switch]$ConDocker
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

function Write-Step([string]$Text) {
    Write-Host ""
    Write-Host "==> $Text" -ForegroundColor Cyan
}

function Find-PythonCommand {
    $candidates = @(
        @("py", "-3.12"),
        @("py", "-3.11"),
        @("py", "-3.10"),
        @("python")
    )
    foreach ($cmd in $candidates) {
        try {
            & $cmd[0] @($cmd[1..($cmd.Length - 1)]) --version *> $null
            if ($LASTEXITCODE -eq 0) {
                return ,$cmd
            }
        } catch {}
    }
    throw "No se encontro Python (3.10+). Instala Python y vuelve a ejecutar este script."
}

Set-Location $PSScriptRoot

if (-not (Test-Path "requirements.txt")) {
    throw "No se encontro requirements.txt. Ejecuta este script desde la raiz del repositorio."
}

# ─── Docker mode ──────────────────────────────────────────────────────────────
if ($ConDocker) {
    Write-Step "Iniciando con Docker Compose (PostgreSQL + backend + frontend)"
    docker compose up --build -d
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "  Backend:  http://localhost:4200" -ForegroundColor Green
        Write-Host "  Frontend: http://localhost:3000" -ForegroundColor Green
        Write-Host ""
        Write-Host "Para detener: docker compose down" -ForegroundColor Yellow
    }
    exit $LASTEXITCODE
}

# ─── Python ───────────────────────────────────────────────────────────────────
Write-Step "Detectando Python"
$pythonCmd = Find-PythonCommand
$pythonExe = $pythonCmd[0]
$pythonArgs = @()
if ($pythonCmd.Length -gt 1) {
    $pythonArgs = $pythonCmd[1..($pythonCmd.Length - 1)]
}

$venvPython = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"

if ($ForzarInstalacion -and (Test-Path ".venv")) {
    Write-Step "Eliminando entorno virtual previo"
    Remove-Item ".venv" -Recurse -Force
}

if (-not (Test-Path $venvPython)) {
    Write-Step "Creando entorno virtual"
    & $pythonExe @pythonArgs -m venv .venv
}

Write-Step "Actualizando pip/setuptools/wheel"
& $venvPython -m pip install --upgrade pip setuptools wheel

Write-Step "Instalando dependencias Python"
& $venvPython -m pip install -r requirements.txt
& $venvPython -m pip install -e ".[dev]"

# ─── Frontend ─────────────────────────────────────────────────────────────────
$frontendDir = Join-Path $PSScriptRoot "frontend"
if (Test-Path (Join-Path $frontendDir "package.json")) {
    Write-Step "Verificando version de Node.js"
    $nodeVersion = (& node -v).Trim()
    Write-Host "Node detectado: $nodeVersion"
    if ($nodeVersion -match "^v(\d+)") {
        $nodeMajor = [int]$Matches[1]
        if ($nodeMajor -lt 20) {
            Write-Host "AVISO: frontend recomienda Node 20+ (version actual: $nodeVersion)." -ForegroundColor Yellow
        }
    }

    Write-Step "Instalando dependencias frontend"
    Push-Location $frontendDir
    try {
        npm install
    } finally {
        Pop-Location
    }
} else {
    Write-Host "AVISO: No se encontro package.json en frontend/. Omitiendo instalacion frontend." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Dependencias instaladas correctamente." -ForegroundColor Green

if ($SoloInstalar) {
    Write-Host ""
    Write-Host "Listo. Para levantar APKG: .\levantar.ps1" -ForegroundColor Yellow
    exit 0
}

# ─── Launch ──────────────────────────────────────────────────────────────────
Write-Step "Limpiando puerto 4200"
$portProcesses = Get-NetTCPConnection -LocalPort 4200 -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess |
    Sort-Object -Unique |
    Where-Object { $_ -gt 0 }
if ($portProcesses) {
    foreach ($procId in $portProcesses) {
        Get-Process -Id $procId -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
        Write-Host "  Detenido proceso $procId en puerto 4200" -ForegroundColor DarkGray
    }
    Start-Sleep -Seconds 1
}

Write-Step "Iniciando backend APKG (puerto 4200)"
$backendJob = Start-Process -NoNewWindow -FilePath $venvPython -ArgumentList "-m", "apkg.server", "--host", "127.0.0.1", "--port", "4200" -PassThru
Start-Sleep -Seconds 3

if (-not $SoloBackend) {
    if (Test-Path (Join-Path $frontendDir "package.json")) {
        Write-Step "Iniciando frontend Vite (puerto 5173) en nueva ventana"
        $frontendCmd = "Set-Location '$frontendDir'; npm run dev"
        Start-Process powershell -NoNewWindow -ArgumentList "-NoExit", "-Command", $frontendCmd | Out-Null
    }

    Write-Host ""
    Write-Host "  Backend:  http://localhost:4200" -ForegroundColor Green
    Write-Host "  Frontend: http://localhost:5173" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Abre http://localhost:5173 en el navegador para ver el dashboard." -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "  Backend: http://localhost:4200" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Para levantar el frontend, ejecuta en otra terminal:" -ForegroundColor Yellow
    Write-Host "    cd $frontendDir && npm run dev" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Presiona Ctrl+C para detener el backend." -ForegroundColor Magenta

Wait-Process -Id $backendJob.Id
