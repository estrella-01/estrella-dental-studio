# Estrella Dental Studio

Tu sonrisa merece brillar.

Sistema de gestión de clínicas dentales orientado a pacientes y tratamientos. Incluye una landing pública, autenticación conectada a la API PHP y un panel con estadísticas reales para administrador e invitado.

## Tecnologías

React 19, TypeScript, Vite y SCSS en el frontend, con React Router y Axios. La API REST usa PHP, PDO, MariaDB y JWT mediante `firebase/php-jwt`. Composer y npm reinstalan las dependencias desde los archivos de bloqueo.


## Desarrollo local

Entorno verificado con Node.js 24.19.0 y npm 11.17.0. Ejecuta estos comandos desde la raíz del repositorio.

```powershell
npm --prefix frontend ci
npm --prefix frontend run dev
npm --prefix frontend run lint
npm --prefix frontend run build
```

Vite muestra la URL local al iniciar. La compilación se genera en `frontend/dist/`.

Para usar el login y el panel, inicia [la API PHP local](#api-php-local) y MariaDB. La variable pública `VITE_API_URL` indica la URL base de Axios. Por defecto se usa `http://127.0.0.1:8000/api`. Si necesitas cambiarla, copia `frontend/.env.example` a `frontend/.env.local`, ajusta la URL y vuelve a iniciar Vite. Conserva un origen del frontend que esté permitido en `CORS_ALLOWED_ORIGINS`.

Abre `/login` con una de las [cuentas de demostración](docs/fase-2.md#datos-y-cuentas-de-demostración-local). El administrador entra en `/admin` y el invitado en `/consulta`. Los módulos `pacientes`, `tratamientos` y `asignaciones` consumen la API. El administrador puede crear, editar y eliminar con confirmación, y el invitado puede consultar, buscar y filtrar. Los datos de demostración son ficticios.

Consulta la [autenticación y el dashboard](docs/fase-5.md) y la [arquitectura, pruebas y capturas de los módulos CRUD](docs/fase-6.md).

## Estructura

- `frontend/` contiene la aplicación React y las herramientas de desarrollo.
- `backend/` contiene la API REST en PHP.
- `database/` contiene el esquema y los datos ficticios para MariaDB.
- `docs/` reúne las decisiones técnicas y versiones.

Consulta [las decisiones iniciales](docs/fase-1.md) para conocer el alcance y las dependencias.

## Importación local con MySQL Front

1. Inicia el servicio MariaDB 10.11.19 desde XAMPP y abre una conexión local en MySQL Front con una cuenta del servidor que pueda crear el esquema y sus tablas. Usa el puerto configurado en XAMPP.
2. Confirma que `estrella_dental` aún no existe. En el editor SQL de la conexión, abre `database/schema.sql` como UTF-8 y ejecuta el archivo completo con **Ejecutar SQL**. Detente si aparece un error.
3. Abre `database/seed.sql` como UTF-8 y ejecútalo una sola vez sobre el esquema recién creado. Configura el cliente para detenerse ante el primer error. Si ocurre un error durante la carga y la transacción sigue abierta, ejecuta `ROLLBACK` en la misma conexión antes de revisar el problema.
4. Actualiza el árbol de objetos y comprueba que aparezcan las cuatro tablas. Los totales esperados son 2 usuarios, 10 pacientes, 8 tratamientos y 16 asignaciones.

Consulta el [modelo de datos y las cuentas de demostración](docs/fase-2.md).

## API PHP local

1. Inicia MariaDB en XAMPP. Si aún no tienes `estrella_dental`, sigue los pasos de [importación](#importación-local-con-mysql-front). Comprueba que PHP tenga habilitados `PDO`, `pdo_mysql` y `mbstring`.
2. Instala las dependencias del backend desde la raíz del repositorio. Si Composer está en PATH, ejecuta:

   ```powershell
   composer --working-dir=backend install
   ```

   Si usas el PHAR, guárdalo como `backend/.composer/composer.phar` y ejecuta PHP de XAMPP con ZIP habilitado solo para el proceso de Composer. [Descarga oficial de Composer](https://getcomposer.org/download/)

   ```powershell
   & C:/xampp/php/php.exe -d extension=zip backend/.composer/composer.phar --working-dir=backend install
   ```

3. Crea `backend/.env` a partir de la plantilla. El siguiente bloque genera 32 bytes aleatorios con el generador criptográfico del sistema y escribe el secreto en el archivo local sin mostrarlo.

   ```powershell
   $envFile = Join-Path (Get-Location) 'backend/.env'
   if (Test-Path -LiteralPath $envFile) { throw 'backend/.env ya existe' }
   $template = [IO.File]::ReadAllText((Join-Path (Get-Location) 'backend/.env.example'))
   $jwtBytes = [byte[]]::new(32)
   $jwtRandom = [Security.Cryptography.RandomNumberGenerator]::Create()
   try { $jwtRandom.GetBytes($jwtBytes) } finally { $jwtRandom.Dispose() }
   $jwtHex = [BitConverter]::ToString($jwtBytes).Replace('-', '').ToLowerInvariant()
   $localSettings = [regex]::Replace($template, '(?m)^JWT_SECRET=(?=\r?$)', 'JWT_SECRET=' + $jwtHex)
   [IO.File]::WriteAllText($envFile, $localSettings)
   git check-ignore -v backend/.env
   ```

   Edita el archivo local y configura `DB_USER` con tu cuenta de MariaDB. Deja `DB_PASSWORD=` vacío únicamente si esa cuenta local no tiene contraseña. La plantilla apunta a `estrella_dental` en `127.0.0.1:3306`. Ajusta host y puerto si tu instalación difiere. Mantén el formato `CLAVE=valor` sin comillas y guarda como UTF-8 sin BOM. `CORS_ALLOWED_ORIGINS` admite varios orígenes separados por comas.

   PHP lee `backend/.env` al procesar las solicitudes. Las variables que ya existan en el proceso tienen precedencia. Si quieres probar la configuración del archivo, abre una sesión sin variables de la API exportadas.

4. Arranca el servidor integrado desde la raíz.

   ```powershell
   & C:/xampp/php/php.exe -S 127.0.0.1:8000 -t backend/public backend/public/index.php
   ```

5. Desde otra terminal, verifica la conexión y prueba el login con las cuentas locales documentadas.

   ```powershell
   Invoke-RestMethod http://127.0.0.1:8000/api/health
   ```

   El resultado esperado es HTTP 200 con `{"data":{"status":"ok","database":"ok"}}`. Si recibes HTTP 500, comprueba que `backend/.env` existe, que `DB_USER` está configurado, que MariaDB está accesible y que Composer generó `backend/vendor/autoload.php`.

La URL base es `http://127.0.0.1:8000/api`. Consulta la [referencia de la API](docs/api.md), las [cuentas de demostración](docs/fase-2.md#datos-y-cuentas-de-demostración-local) y los [resultados de la fase 3](docs/fase-3.md).

## Pruebas y evidencias

Ejecuta `npm --prefix frontend run lint` y `npm --prefix frontend run build` para verificar el frontend. La [suite HTTP del backend](backend/tests/api-smoke.mjs) requiere MariaDB con los datos ficticios importados y el usuario de conexión configurado en el entorno. Crea y elimina registros temporales. Consulta cómo ejecutarla en la [fase 3](docs/fase-3.md).

En la auditoría local de la [fase 7](docs/fase-7.md), Lighthouse obtuvo **100 en rendimiento, accesibilidad, buenas prácticas y SEO**, tanto en móvil como en escritorio. Están disponibles los informes y las capturas de [escritorio](docs/capturas/fase-7/landing-escritorio.jpg) y [móvil](docs/capturas/fase-7/landing-movil.jpg), así como las [capturas de los módulos CRUD](docs/fase-6.md#capturas).

Las cuentas, los pacientes y los historiales del archivo `database/seed.sql` son ficticios y de uso académico. Genera tus propias credenciales de conexión y un secreto JWT local para ejecutar la aplicación.


## Preparación para producción

La configuración de Vercel está en `frontend/vercel.json`. El backend PHP debe servirse desde `backend/public/`; el frontend no aloja el código PHP. Configura `VITE_API_URL` con la URL HTTPS de la API y define `VITE_PUBLIC_SITE_URL` cuando esté confirmado el dominio definitivo. El modo del backend `APP_ENV=production` valida la configuración de CORS y de la cuenta de base de datos. La conexión remota a MariaDB requiere una CA TLS.

Usa la [lista previa al despliegue](docs/checklist-despliegue.md) para la configuración y las verificaciones en el alojamiento. La [auditoría de la fase 7](docs/fase-7.md) incluye Lighthouse, accesibilidad, pruebas de seguridad y riesgos de sesión. Los perfiles y registros actuales son de demostración académica.
