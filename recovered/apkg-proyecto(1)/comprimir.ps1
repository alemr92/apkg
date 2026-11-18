param(
    [string]$Nombre = "apkg-proyecto.zip",
    [switch]$SoloCodigo,
    [switch]$SinFrontend
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
Set-Location $PSScriptRoot

function Write-Step([string]$Text) {
    Write-Host ""
    Write-Host "==> $Text" -ForegroundColor Cyan
}

# Extensiones de código fuente (modo SoloCodigo)
$extCode = @("*.py", "*.js", "*.ts", "*.tsx", "*.jsx", "*.css", "*.html",
             "*.json", "*.yaml", "*.yml", "*.toml", "*.cfg", "*.ini",
             "*.java", "*.kt", "*.xml", "*.gradle", "*.properties",
             "*.md", "*.sh", "*.ps1", "*.bat", "*.txt", "*.sql",
             "*.vue", "*.svelte", "*.prisma", "*.graphql", "*.proto",
             "*.env.example", "*.hbs", "*.mustache")

# Nombres de archivo/directorio a excluir
$excluirNombres = @(
    ".venv", "..venv", "venv", "env",
    "node_modules",
    ".git", ".git-hooks",
    "__pycache__",
    ".pytest_cache", ".coverage", "htmlcov",
    ".vscode", ".idea",
    ".next", "dist", "out", "build",
    ".DS_Store", "Thumbs.db",
    ".env", ".apkg",
    "site",
    ".ruff_cache", ".mypy_cache",
    "*.egg-info"
)

$excluirExt = @(".pyc", ".pyo", ".pyd", ".so", ".o", ".obj",
                ".log", ".tmp", ".swp", ".swo",
                ".tar", ".gz", ".zip", ".rar", ".7z",
                ".exe", ".dll", ".bin",
                ".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg",
                ".ttf", ".woff", ".woff2", ".eot")

$excluirArchivos = @("package-lock.json", "yarn.lock", "pnpm-lock.yaml")

Write-Step "Escaneando archivos..."

$archivos = Get-ChildItem -Recurse -File | Where-Object {
    $rel = $_.FullName.Substring((Get-Location).Path.Length + 1)
    $parts = $rel -split "[\\/]"

    # Excluir por directorio
    foreach ($part in $parts) {
        if ($excluirNombres -contains $part) { return $false }
        if ($part -like "*.egg-info") { return $false }
    }

    # Excluir por extension
    $ext = $_.Extension.ToLower()
    if ($excluirExt -contains $ext) { return $false }

    # Excluir archivos lock
    if ($_.Name -in $excluirArchivos) { return $false }

    # Modo SoloCodigo: solo codigo fuente
    if ($SoloCodigo) {
        $ok = $false
        foreach ($pat in $extCode) {
            if ($rel -like $pat) { $ok = $true; break }
        }
        if (-not $ok) {
            $base = $_.Name
            if ($base -in @("Dockerfile", "Makefile", "Gemfile", "Rakefile")) { $ok = $true }
        }
        if (-not $ok -or $_.Name -like "*.min.*") { return $false }
    }

    return $true
}

$total = $archivos.Count
Write-Host "Archivos a comprimir: $total" -ForegroundColor Yellow

if ($total -eq 0) {
    Write-Host "No hay archivos para comprimir." -ForegroundColor Red
    exit 1
}

# Preview
Write-Step "Archivos incluidos (primeros 25):"
$archivos | Select-Object -First 25 | ForEach-Object {
    Write-Host "  + $($_.FullName.Substring((Get-Location).Path.Length + 1))" -ForegroundColor DarkGray
}
if ($total -gt 25) {
    Write-Host "  ... y $($total - 25) mas" -ForegroundColor DarkGray
}

# Comprimir
Write-Step "Comprimiendo a $Nombre ..."

if (Test-Path $Nombre) { Remove-Item $Nombre -Force }

Compress-Archive -Path ($archivos.FullName) -DestinationPath $Nombre -CompressionLevel Optimal

if ($?) {
    $f = Get-Item $Nombre
    $sizeMB = [int]($f.Length / 1MB * 100) / 100
    Write-Host ""
    Write-Host "Creado: $Nombre ($sizeMB MB, $total archivos)" -ForegroundColor Green
    Write-Host ""
    Write-Host "Listo para subir a la IA." -ForegroundColor Yellow
} else {
    Write-Host "Error al comprimir." -ForegroundColor Red
}
