# Pruebas automatizadas para evidencias (video)

Archivos creados:
- `scripts/test-access.ps1` : Script PowerShell que ejecuta login, pruebas de acceso y logout para usuario normal y admin. Escribirá la salida en `logs/test-access-output.txt`.
- `logs/test-access-output.txt` : Archivo donde se guarda la salida del script.

Requisitos previos:
1. Tener el servidor corriendo en `http://localhost:3000` (ejecutar `npm start` desde la raíz del proyecto).
2. Tener PowerShell en Windows y permisos para ejecutar scripts (si corresponde, ejecutar `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` como administrador).

Cómo ejecutar y grabar el video:
1. Abre PowerShell en la carpeta raíz del proyecto:

```powershell
cd "c:\Users\brulo\OneDrive\Desktop\Backend trenes"

# (Opcional) permitir ejecución temporal de scripts
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

2. Ejecuta el script para generar la salida:

```powershell
./scripts/test-access.ps1
```

3. Mientras el script se ejecuta, graba tu pantalla con tu herramienta preferida (OBS, Xbox Game Bar, o la cámara de tu teléfono enfocando la pantalla). En el video debe verse:
   a) Intento de entrar a `/user/*` y `/admin/*` sin sesión (debe denegar o redirigir).
   b) Login como `usuario` / `usuario123` y mostrar que puede acceder a `/user/dashboard` y no a `/admin/dashboard`.
   c) Login como `admin` / `admin123` y mostrar que puede acceder a ambas rutas.
   d) Cerrar sesión y mostrar que ya no puede acceder a rutas protegidas.

4. Después de la ejecución, abre `logs/test-access-output.txt` y verifica/adjunta ese archivo o inclúyelo como parte de la evidencia del video.

Notas:
- El script usa cookies de sesión en memoria; por eso las llamadas posteriores con la misma sesión simulan correctamente el comportamiento del navegador.
- Si algun puerto o URL difiere, modifica `$baseUrl` en `scripts/test-access.ps1`.

Si quieres, puedo:
- Añadir tiempo extra (pausas) entre pasos para que sea más fácil grabarlo.
- Generar una versión del script que abra las páginas en el navegador para que la grabación muestre la UI en vez de la salida en consola.

He añadido ahora:

- `scripts/test-access-visual.ps1`: abre `/login` en tu navegador, espera para que inicies sesión manualmente y luego abre `/user/dashboard`, `/user/profile`, `/admin/dashboard` y `/admin/manage` con pausas entre ellas para que puedas grabar la pantalla.

Sugerencia rápida para grabar (visual):
1. Ejecuta `npm start` en una terminal.
2. En otra terminal ejecuta `./scripts/test-access-visual.ps1`.
3. Al abrir `/login` completa el login con las credenciales de prueba (usuario/admin) y espera a que el script abra las rutas para mostrarlas en la grabación.

Si quieres que el script visual abra las rutas automáticamente tras el login (sin interacción manual), puedo añadir automatización con Playwright/Puppeteer, pero eso añadirá dependencias al proyecto (¿quieres que lo haga?).
