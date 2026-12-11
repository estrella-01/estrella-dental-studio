# Fase 8.3 · Backend PHP en Render

## Configuración del servicio

Configura un **Web Service** de tipo **Docker** vinculado a `estrella-01/estrella-dental-studio` y a la rama `main` cuando se autorice el despliegue. Selecciona `backend` como directorio raíz, `./Dockerfile` como ruta del Dockerfile y `.` como contexto de construcción. Deja vacío **Docker Command** para usar el arranque incluido. Configura `/api/health` como comprobación HTTP. La ruta consulta MariaDB, por lo que exige que estén configurados el acceso y la CA remota. [Docker en Render](https://render.com/docs/docker) · [Directorio raíz](https://render.com/docs/monorepo-support) · [Health checks](https://render.com/docs/health-checks)

La imagen usa PHP 8.5 sobre Debian Trixie con Apache. PDO y mbstring vienen de la base y se compila `pdo_mysql`. Composer instala las dependencias de producción desde el lockfile y verifica la plataforma. Se copia el autoloader a la imagen final. Apache escucha en `0.0.0.0:$PORT`, con `10000` como valor predeterminado, y utiliza `backend/public` como única raíz pública. Las reglas existentes reenvían al controlador frontal y preservan `Authorization`. El contexto de Docker admite solo el código PHP necesario y los manifiestos de Composer. [Imagen oficial de PHP](https://hub.docker.com/_/php) · [Puerto de Render](https://render.com/docs/web-services#port-binding)

## Variables de entorno

Configura las variables en el servicio. El build no requiere secretos. [Variables en Render](https://render.com/docs/configure-environment-variables)

| Variable | Configuración |
| --- | --- |
| `PORT` | Render lo proporciona. La imagen usa `10000` si no se modifica. |
| `APP_ENV` | `production`, valor predeterminado de la imagen. |
| `DB_HOST` | Nombre de host MySQL o MariaDB accesible desde Render. Debe coincidir con el certificado del servidor. |
| `DB_PORT` | Puerto del proveedor. El backend admite puertos alternativos y usa `3306` por defecto. |
| `DB_NAME` | `estrella_dental` o el nombre de esquema asignado. Importa el esquema por separado antes de habilitar el servicio. |
| `DB_USER`, `DB_PASSWORD` | Cuenta dedicada con privilegios mínimos y su contraseña. Producción exige un usuario distinto de `root`. |
| `DB_SSL_CA` | Ruta del archivo PEM de la CA del proveedor. Sube el archivo como Secret File y usa, por ejemplo, `/etc/secrets/mysql-ca.pem`. PHP debe poder leerlo. PDO verifica el certificado del servidor. |
| `JWT_SECRET` | Secreto aleatorio de al menos 32 bytes, guardado en el entorno del servicio. |
| `JWT_TTL_SECONDS` | Opcional. Predeterminado `3600`. |
| `CORS_ALLOWED_ORIGINS` | Orígenes HTTPS exactos del frontend, separados por comas, sin ruta ni barra final. |
| `LOGIN_RATE_MAX`, `LOGIN_RATE_WINDOW_SECONDS` | Opcionales. Predeterminados de 10 intentos por 60 segundos. |
| `LOGIN_RATE_DIR` | Opcional. Directorio privado y escribible por `www-data`. La imagen prepara `/var/www/html/var/login-rate`. |

Render proporciona los archivos secretos en tiempo de ejecución en `/etc/secrets/`. No incluyas el certificado ni las credenciales en Git ni en argumentos de construcción. [Secretos de Docker en Render](https://render.com/docs/docker-secrets)

## Limitador de login

El limitador guarda contadores por IP en el almacenamiento local del contenedor. En un servicio con almacenamiento efímero, se reinician al reemplazar o reiniciar la instancia; además, cada réplica mantiene su propio contador. Si se usa un disco persistente, monta un directorio fuera de la raíz web, configura `LOGIN_RATE_DIR` y verifica los permisos efectivos de `www-data`. Un disco conserva archivos para una instancia, pero el control distribuido requiere un limitador compartido o en el perímetro. Detrás de un proxy, comprueba qué IP recibe Apache en `REMOTE_ADDR` antes de confiar en el límite por cliente. [Discos persistentes de Render](https://render.com/docs/disks)

## Verificación

Desde la raíz del repositorio, con un motor Docker activo:

```powershell
docker build --check -f backend/Dockerfile backend
docker build -f backend/Dockerfile -t estrella-backend:render-local backend
docker run --rm --env-file "ruta/a/render-test.env" -p 127.0.0.1:10000:10000 estrella-backend:render-local
```

Usa un archivo local de prueba fuera del repositorio con un servicio MySQL o MariaDB de prueba accesible y TLS configurado. Desde otra terminal, consulta `http://127.0.0.1:10000/api/health` y comprueba la autenticación y CORS con el origen configurado.

### Resultado local

- `docker build --check` pasó sin avisos y la imagen se compiló localmente con PHP 8.5.13. Composer instaló `firebase/php-jwt` 7.3.0 desde el lockfile y validó PDO, PDO MySQL y mbstring.
- El contenedor temporal respondió en un `PORT` alternativo. Las solicitudes GET, POST, PUT y DELETE llegaron al middleware con HTTP 401 sin credenciales. Apache transmitió `Authorization` y el preflight OPTIONS devolvió HTTP 204 con el origen permitido.
- Los archivos privados quedaron fuera de la raíz pública. La imagen final carece del archivo `.env` local y de los artefactos de prueba. Con un límite temporal de un intento, el segundo login devolvió HTTP 429 con `Retry-After`.
- Se comprobó en Apache de XAMPP que el backend lee un `DB_PORT` no estándar y rechaza la conexión sin CA o con una CA ilegible. El contenedor devolvió HTTP 500 controlado al probar una CA inexistente. Queda pendiente obtener HTTP 200 con la base remota y su certificado reales.

La base de datos local quedó intacta. El contenedor de prueba se detuvo y no se realizaron commits, push ni despliegues.

### Diagnóstico del health check en Render

`GET /api/health` sin cabecera `Origin` comprueba la configuración de base de datos y ejecuta `SELECT 1`. Puede responder 200 mientras aún falta configurar el login o el frontend. Esas rutas siguen exigiendo `JWT_SECRET` y orígenes HTTPS válidos en `CORS_ALLOWED_ORIGINS`.

Para Railway configura `DB_HOST=shinkansen.proxy.rlwy.net`, `DB_PORT=34801`, `DB_NAME=railway` y `DB_USER=estrella_api`. Configura `DB_PASSWORD` con la contraseña de esa cuenta. En **Environment → Secret Files** crea `mysql-ca.pem` con el certificado público de la CA que firmó el servidor, y fija `DB_SSL_CA=/etc/secrets/mysql-ca.pem`. No cargues una clave privada. La imagen agrega `www-data` al grupo 1000 para permitir la lectura del montaje de Render. [Archivos secretos en Docker](https://render.com/docs/docker-secrets#accessing-secret-files-at-runtime)

Los logs distinguen variables obligatorias, CA ausente, ilegible o inválida, y fallos de conexión, TLS o autenticación de MySQL. Las respuestas de error siguen siendo genéricas. El backend verifica el certificado y rechaza una sesión que no haya negociado un cifrado TLS cuando se ha configurado una CA.
