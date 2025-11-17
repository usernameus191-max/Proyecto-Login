<#
Script visual para grabación: test-access-visual.ps1
Objetivo: Abrir páginas en tu navegador y añadir pausas para que puedas interactuar (hacer login manualmente) y grabar la pantalla.
Uso:
  1) Asegúrate que el servidor está corriendo: npm start
  2) Ejecuta este script: ./scripts/test-access-visual.ps1
  3) El script abrirá la página /login. Durante los primeros 20-30s debes realizar el login con las credenciales de prueba.
  4) El script esperará y abrirá las páginas de usuario/admin con pausas entre ellas para que las grabes.

Notas:
- Este script no automatiza el login dentro del navegador. Abre la URL de login para que tú hagas el login manual y se guarde la cookie de sesión en el navegador.
- Ajusta los tiempos (Start-Sleep) si necesitas más o menos tiempo para grabar.
#>

$baseUrl = 'http://localhost:3000'

Write-Host "Abriendo navegador en $baseUrl/login - espera para hacer login manualmente..."
Start-Process "$baseUrl/login"

# Tiempo para que inicies sesión manualmente y el navegador guarde la cookie de sesión.
# Ajusta este valor a tus necesidades (ej. 25 o 30 segundos si vas a usar la cámara del móvil para grabar).
$loginWaitSeconds = 30
Write-Host "Esperando $loginWaitSeconds segundos para que completes el login..."
Start-Sleep -Seconds $loginWaitSeconds

# Abrir dashboard de usuario (para usuario normal)
Write-Host "Abriendo /user/dashboard"
Start-Process "$baseUrl/user/dashboard"
Start-Sleep -Seconds 6

# Abrir perfil de usuario
Write-Host "Abriendo /user/profile"
Start-Process "$baseUrl/user/profile"
Start-Sleep -Seconds 6

# Intento de acceso a admin (para mostrar denegación si estás con usuario normal)
Write-Host "Abriendo /admin/dashboard (si eres usuario normal, se debe redirigir o denegar)"
Start-Process "$baseUrl/admin/dashboard"
Start-Sleep -Seconds 6

Write-Host "Abriendo /admin/manage"
Start-Process "$baseUrl/admin/manage"
Start-Sleep -Seconds 6

Write-Host "Pausa final - si quieres, ahora repite con el usuario admin: abre $baseUrl/login y haz login como admin, luego ejecuta nuevamente este script o navega a /admin/dashboard y /admin/manage para mostrar acceso." 
Start-Sleep -Seconds 5

Write-Host "Script visual completado. Graba la pantalla durante la ejecución para obtener evidencia UI."