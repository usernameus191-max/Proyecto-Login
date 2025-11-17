# Script de prueba de accesos para el proyecto Backend trenes
# Uso: PowerShell: ./scripts/test-access.ps1
# Este script:
#  - Hace login como usuario normal y admin
#  - Intenta acceder a rutas protegidas (/user/* y /admin/*)
#  - Hace logout y vuelve a intentar acceder
#  - Guarda la salida en logs/test-access-output.txt

$ErrorActionPreference = 'Continue'
$baseUrl = 'http://localhost:3000'
$logFile = Join-Path -Path (Resolve-Path "./logs") -ChildPath 'test-access-output.txt'
New-Item -Path $logFile -ItemType File -Force | Out-Null

function Log { param($line) ; $t = Get-Date -Format 'yyyy-MM-dd HH:mm:ss' ; $entry = "[$t] $line" ; $entry | Tee-Object -FilePath $logFile -Append }

function TryRequest($session, $method, $uri, $body = $null) {
  try {
    if ($method -eq 'GET') {
      $resp = Invoke-WebRequest -Uri $uri -Method GET -WebSession $session -UseBasicParsing -ErrorAction Stop
    } else {
      $resp = Invoke-WebRequest -Uri $uri -Method $method -ContentType 'application/json' -Body $body -WebSession $session -UseBasicParsing -ErrorAction Stop
    }
    $status = $resp.StatusCode
    $content = $resp.Content
    Log "$method $uri -> Status: $status"
    if ($content) {
      $snippet = $content.Substring(0,[math]::Min(600,$content.Length)) -replace "\r|\n"," "
      Log "Content snippet: $snippet"
    }
    return $resp
  } catch {
    Log "$method $uri -> ERROR: $($_.Exception.Message)"
    return $null
  }
}

# 1) Usuario normal
$sessionUser = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Log '--- INICIANDO PRUEBAS: USUARIO NORMAL ---'
$body = '{"username":"usuario","password":"usuario123"}'
TryRequest $sessionUser 'POST' "$baseUrl/auth/login" $body | Out-Null
TryRequest $sessionUser 'GET' "$baseUrl/user/dashboard" | Out-Null
TryRequest $sessionUser 'GET' "$baseUrl/user/profile" | Out-Null
TryRequest $sessionUser 'GET' "$baseUrl/admin/dashboard" | Out-Null
TryRequest $sessionUser 'GET' "$baseUrl/admin/manage" | Out-Null

# Logout usuario normal
TryRequest $sessionUser 'POST' "$baseUrl/auth/logout" | Out-Null
# Intentar acceso después de logout
TryRequest $sessionUser 'GET' "$baseUrl/user/dashboard" | Out-Null

# 2) Usuario admin
$sessionAdmin = New-Object Microsoft.PowerShell.Commands.WebRequestSession
Log '--- INICIANDO PRUEBAS: ADMIN ---'
$bodyAdmin = '{"username":"admin","password":"admin123"}'
TryRequest $sessionAdmin 'POST' "$baseUrl/auth/login" $bodyAdmin | Out-Null
TryRequest $sessionAdmin 'GET' "$baseUrl/admin/dashboard" | Out-Null
TryRequest $sessionAdmin 'GET' "$baseUrl/admin/manage" | Out-Null
TryRequest $sessionAdmin 'GET' "$baseUrl/user/dashboard" | Out-Null
TryRequest $sessionAdmin 'GET' "$baseUrl/user/profile" | Out-Null

# Logout admin
TryRequest $sessionAdmin 'POST' "$baseUrl/auth/logout" | Out-Null
# Intentar acceso después de logout
TryRequest $sessionAdmin 'GET' "$baseUrl/admin/dashboard" | Out-Null

Log '--- PRUEBAS COMPLETADAS ---'
Write-Host "Salida guardada en: $logFile"