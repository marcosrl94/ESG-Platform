# Script PowerShell para iniciar BBVA SPO Generator en Windows

Write-Host "🚀 Iniciando BBVA SPO Generator..." -ForegroundColor Blue
Write-Host ""

# Verificar Node.js
try {
    $nodeVersion = node -v
    Write-Host "✅ Node.js encontrado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js no está instalado. Por favor instálalo desde https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Verificar Docker (para Redis)
$useDocker = $false
try {
    docker --version | Out-Null
    $useDocker = $true
    Write-Host "✅ Docker encontrado" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Docker no encontrado. Intentando usar Redis local..." -ForegroundColor Yellow
}

# Iniciar Redis con Docker si es necesario
if ($useDocker) {
    Write-Host ""
    Write-Host "🐳 Verificando contenedor Redis..." -ForegroundColor Blue
    
    $containerExists = docker ps -a --format '{{.Names}}' | Select-String -Pattern "^redis-bbva$"
    
    if ($containerExists) {
        $containerRunning = docker ps --format '{{.Names}}' | Select-String -Pattern "^redis-bbva$"
        if ($containerRunning) {
            Write-Host "✅ Contenedor Redis ya está ejecutándose" -ForegroundColor Green
        } else {
            Write-Host "🔄 Iniciando contenedor Redis..." -ForegroundColor Yellow
            docker start redis-bbva 2>$null
            if ($LASTEXITCODE -ne 0) {
                docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
            }
            Start-Sleep -Seconds 2
            Write-Host "✅ Redis iniciado" -ForegroundColor Green
        }
    } else {
        Write-Host "🔄 Creando e iniciando contenedor Redis..." -ForegroundColor Yellow
        docker run -d -p 6379:6379 --name redis-bbva redis:7-alpine
        Start-Sleep -Seconds 2
        Write-Host "✅ Redis iniciado" -ForegroundColor Green
    }
}

# Verificar archivo .env del backend
if (-not (Test-Path "backend\.env")) {
    Write-Host ""
    Write-Host "⚠️  Archivo backend\.env no encontrado" -ForegroundColor Yellow
    Write-Host "📝 Creando archivo .env desde .env.example..." -ForegroundColor Blue
    
    if (Test-Path "backend\.env.example") {
        Copy-Item "backend\.env.example" "backend\.env"
        Write-Host "⚠️  IMPORTANTE: Edita backend\.env y agrega tu GEMINI_API_KEY" -ForegroundColor Yellow
    } else {
        Write-Host "❌ No se encontró backend\.env.example" -ForegroundColor Red
    }
}

# Verificar dependencias del backend
if (-not (Test-Path "backend\node_modules")) {
    Write-Host ""
    Write-Host "📦 Instalando dependencias del backend..." -ForegroundColor Blue
    Set-Location backend
    npm install
    Set-Location ..
    Write-Host "✅ Dependencias del backend instaladas" -ForegroundColor Green
}

# Verificar dependencias del frontend
if (-not (Test-Path "node_modules")) {
    Write-Host ""
    Write-Host "📦 Instalando dependencias del frontend..." -ForegroundColor Blue
    npm install
    Write-Host "✅ Dependencias del frontend instaladas" -ForegroundColor Green
}

# Función para limpiar procesos al salir
function Cleanup {
    Write-Host ""
    Write-Host "🛑 Deteniendo servicios..." -ForegroundColor Yellow
    if ($backendJob) { Stop-Job $backendJob; Remove-Job $backendJob }
    if ($frontendJob) { Stop-Job $frontendJob; Remove-Job $frontendJob }
    Write-Host "✅ Servicios detenidos" -ForegroundColor Green
}

# Registrar cleanup
Register-EngineEvent PowerShell.Exiting -Action { Cleanup }

# Iniciar backend
Write-Host ""
Write-Host "🔧 Iniciando backend..." -ForegroundColor Blue
Set-Location backend
$backendJob = Start-Job -ScriptBlock { npm run dev } -Name "Backend"
Set-Location ..

# Esperar a que el backend esté listo
Write-Host "⏳ Esperando a que el backend esté listo..." -ForegroundColor Yellow
$backendReady = $false
for ($i = 1; $i -le 30; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3001/health" -TimeoutSec 1 -UseBasicParsing -ErrorAction SilentlyContinue
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ Backend listo en http://localhost:3001" -ForegroundColor Green
            $backendReady = $true
            break
        }
    } catch {
        Start-Sleep -Seconds 1
    }
}

if (-not $backendReady) {
    Write-Host "⚠️  Backend no respondió en 30 segundos, pero continuando..." -ForegroundColor Yellow
}

# Iniciar frontend
Write-Host ""
Write-Host "🎨 Iniciando frontend..." -ForegroundColor Blue
$frontendJob = Start-Job -ScriptBlock { npm run dev } -Name "Frontend"

# Esperar un poco
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "════════════════════════════════════════" -ForegroundColor Green
Write-Host "✅ BBVA SPO Generator está ejecutándose" -ForegroundColor Green
Write-Host "════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "📍 URLs:" -ForegroundColor Blue
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host "   Backend:  http://localhost:3001" -ForegroundColor Green
Write-Host "   Health:   http://localhost:3001/health" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Presiona Ctrl+C para detener todos los servicios" -ForegroundColor Yellow
Write-Host ""

# Mostrar logs
Write-Host "📋 Para ver logs del backend:" -ForegroundColor Blue
Write-Host "   Receive-Job -Name Backend -Keep" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Para ver logs del frontend:" -ForegroundColor Blue
Write-Host "   Receive-Job -Name Frontend -Keep" -ForegroundColor Cyan
Write-Host ""

# Mantener el script ejecutándose
try {
    while ($true) {
        Start-Sleep -Seconds 1
        Receive-Job -Job $backendJob, $frontendJob -ErrorAction SilentlyContinue | Out-Null
    }
} finally {
    Cleanup
}
