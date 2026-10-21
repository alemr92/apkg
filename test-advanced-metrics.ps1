# Test script para verificar nuevas métricas

Write-Host "`n" -NoNewline
Write-Host "═══════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  🧪 TEST DE INTEGRACIÓN - MÉTRICAS AVANZADAS" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

$ErrorActionPreference = "Continue"

# Set working directory
Set-Location "c:\dev\apkg"

# Test 1: Python module imports
Write-Host "📦 Test 1: Verificando imports de módulos..." -ForegroundColor Yellow
$importTest = C:\Python312\python.exe -c @"
try:
    from apkg.metrics.cohesion_calculator import CohesionCalculator
    from apkg.metrics.coupling_calculator import CouplingCalculator
    from apkg.semantic.description_generator import DescriptionGenerator
    from apkg.semantic.responsibility_inferrer import ResponsibilityInferrer
    from apkg.flows.sequence_analyzer import SequenceAnalyzer
    from apkg.flows.request_tracer import RequestTracer
    print('✅ Todos los módulos se importan correctamente')
    exit(0)
except Exception as e:
    print(f'❌ Error: {e}')
    exit(1)
"@

if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✅ Imports exitosos`n" -ForegroundColor Green
} else {
    Write-Host "  ❌ Error en imports`n" -ForegroundColor Red
    exit 1
}

# Test 2: Run analysis
Write-Host "🔍 Test 2: Ejecutando análisis completo..." -ForegroundColor Yellow
Write-Host "  Proyecto: examples/spring-basic" -ForegroundColor Gray
Write-Host "  Output: test-metrics-output`n" -ForegroundColor Gray

$analysisStart = Get-Date
C:\Python312\python.exe -m apkg analyze examples/spring-basic --output test-metrics-output --format all 2>&1 | Out-Null
$analysisEnd = Get-Date
$analysisDuration = ($analysisEnd - $analysisStart).TotalSeconds

if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✅ Análisis completado en $([math]::Round($analysisDuration, 2))s`n" -ForegroundColor Green
} else {
    Write-Host "  ❌ Error en análisis`n" -ForegroundColor Red
    exit 1
}

# Test 3: Verify JSON output
Write-Host "📊 Test 3: Verificando outputs generados..." -ForegroundColor Yellow

$jsonPath = "test-metrics-output\analysis\analysis_report.json"
if (Test-Path $jsonPath) {
    Write-Host "  ✅ analysis_report.json generado" -ForegroundColor Green
    
    $json = Get-Content $jsonPath -Raw | ConvertFrom-Json
    
    # Check for advanced metrics
    $classesWithMetrics = 0
    $classesWithCohesion = 0
    $classesWithCoupling = 0
    $classesWithDescriptions = 0
    
    foreach ($class in $json.universal.classes) {
        if ($class.cohesion_metrics) {
            $classesWithCohesion++
        }
        if ($class.coupling_metrics) {
            $classesWithCoupling++
        }
        if ($class.auto_description) {
            $classesWithDescriptions++
        }
    }
    
    Write-Host "    • Clases con métricas de cohesión: $classesWithCohesion" -ForegroundColor Cyan
    Write-Host "    • Clases con métricas de acoplamiento: $classesWithCoupling" -ForegroundColor Cyan
    Write-Host "    • Clases con descripciones auto: $classesWithDescriptions" -ForegroundColor Cyan
    
    # Check for sequence diagrams
    if ($json.sequence_diagrams) {
        Write-Host "    • Sequence diagrams generados: $($json.sequence_diagrams.Count)" -ForegroundColor Cyan
    }
    
    # Check for request traces
    if ($json.request_traces) {
        Write-Host "    • Request traces generados: $($json.request_traces.Count)" -ForegroundColor Cyan
    }
    
    Write-Host ""
} else {
    Write-Host "  ❌ analysis_report.json no encontrado`n" -ForegroundColor Red
}

# Test 4: Verify Markdown output
$mdPath = "test-metrics-output\analysis\ARCHITECTURE.md"
if (Test-Path $mdPath) {
    Write-Host "  ✅ ARCHITECTURE.md generado" -ForegroundColor Green
    
    $mdContent = Get-Content $mdPath -Raw
    
    if ($mdContent -match "Advanced Quality Metrics") {
        Write-Host "    • ✅ Sección de métricas avanzadas encontrada" -ForegroundColor Green
    } else {
        Write-Host "    • ⚠️  Sección de métricas avanzadas NO encontrada" -ForegroundColor Yellow
    }
    
    Write-Host ""
} else {
    Write-Host "  ❌ ARCHITECTURE.md no encontrado`n" -ForegroundColor Red
}

# Test 5: Verify PDF output
$pdfPath = "test-metrics-output\documentation\REPORT.pdf"
if (Test-Path $pdfPath) {
    $pdfSize = (Get-Item $pdfPath).Length / 1KB
    Write-Host "  ✅ REPORT.pdf generado ($([math]::Round($pdfSize, 2)) KB)" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host "  ❌ REPORT.pdf no encontrado`n" -ForegroundColor Red
}

Write-Host "═══════════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  ✅ TESTS COMPLETADOS" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════════════════════`n" -ForegroundColor Cyan

Write-Host "📁 Outputs generados en: test-metrics-output/" -ForegroundColor White
Write-Host "   • analysis/analysis_report.json - Modelo completo con métricas" -ForegroundColor Gray
Write-Host "   • analysis/ARCHITECTURE.md - Documentación con métricas" -ForegroundColor Gray
Write-Host "   • documentation/REPORT.pdf - PDF con sección de métricas`n" -ForegroundColor Gray

Write-Host "🌐 Para ver en el dashboard:" -ForegroundColor White
Write-Host "   1. cd dashboard-ui" -ForegroundColor Gray
Write-Host "   2. npm run prepare-model -- ../test-metrics-output/analysis/analysis_report.json" -ForegroundColor Gray
Write-Host "   3. npm run dev`n" -ForegroundColor Gray
