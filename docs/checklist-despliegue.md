# Lista de verificación previa al despliegue

Esta lista separa las comprobaciones locales de las que requieren infraestructura. La aplicación y los datos actuales son una demostración académica.

## Frontend en Vercel

- [ ] Seleccionar `frontend` como Root Directory, framework Vite, Node 24, compilación `npm run build` y salida `dist`.
- [ ] Configurar `VITE_API_URL` con la URL HTTPS pública de la API, incluido el sufijo `/api`. El build en Vercel exige HTTPS. Las variables `VITE_` son visibles en el navegador.
- [ ] Definir `VITE_PUBLIC_SITE_URL` con el origen HTTPS definitivo del sitio una vez confirmado. La compilación genera canonical, Open Graph absoluto, `sitemap.xml` y su referencia en `robots.txt`. Mantener vacía esta variable en pruebas que no deban indicar un dominio canónico.
- [ ] Comprobar HTTPS y la recarga directa de `/login`, `/admin/pacientes` y `/consulta/asignaciones`. `frontend/vercel.json` configura el fallback SPA y la cabecera `X-Robots-Tag` en login, acceso restringido y zonas privadas. [Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [ ] Validar la CSP desde el navegador contra la API real y comprobar las cabeceras efectivas. La compilación restringe `connect-src` al origen del frontend y de la API configurada. Las cabeceras de Vercel aportan protección contra marcos y HTTPS estricto.
- [ ] Proteger los previews que contengan información de trabajo y comprobar los metadatos y el sitemap desde el dominio efectivo.

## Backend PHP y MariaDB remotos

- [ ] Elegir un alojamiento PHP compatible con Composer, PHP 8.2 o superior y las extensiones declaradas. Instalar el lockfile con `composer install --no-dev --optimize-autoloader`. Usar un servidor web con PHP para producción.
- [ ] Fijar el document root exclusivamente en `backend/public/`. Para Apache, habilitar `mod_rewrite` y permitir las directivas `FileInfo`, `Options` e `Indexes` si se usa el `.htaccess` incluido. Para Nginx, enrutar los paths al controlador frontal `index.php` y pasar el encabezado `Authorization` a PHP. Verificar desde fuera que `.env`, `config/`, `vendor/`, `var/`, los scripts y los archivos de Composer no sean accesibles.
- [ ] Configurar `APP_ENV=production`, un `JWT_SECRET` aleatorio de al menos 32 bytes y una lista exacta de orígenes HTTPS en `CORS_ALLOWED_ORIGINS`. Mantener las credenciales en variables privadas o en un archivo fuera del document root.
- [ ] Forzar HTTPS en el servidor o proxy y validar la configuración de HSTS. Mantener `display_errors` desactivado y restringir el acceso a logs.
- [ ] Configurar una cuenta de MariaDB dedicada con privilegios mínimos en `estrella_dental` y contraseña. Usar una cuenta separada para aplicar el esquema. Para una conexión remota, suministrar en `DB_SSL_CA` el certificado CA del proveedor y comprobar el cifrado con el servidor definitivo.
- [ ] Confirmar que `backend/var/login-rate/` o `LOGIN_RATE_DIR` sea escribible y privado. El límite local usa `LOGIN_RATE_MAX` y `LOGIN_RATE_WINDOW_SECONDS`. Detrás de un proxy, configurar la IP real solo desde proxies de confianza. Si hay varias instancias, aplicar también un limitador compartido en el perímetro.
- [ ] Definir copias de seguridad y comprobar una restauración. Mantener los datos ficticios únicamente en un entorno de demostración controlado.

## Antes de usar datos reales

- [ ] Sustituir o eliminar las cuentas de demostración. El rol invitado actual tiene acceso de lectura a todo el conjunto ficticio.
- [ ] Definir permisos por usuario, funciones y recursos clínicos, controles de acceso contextual, auditoría de accesos, minimización de datos y políticas de retención.
- [ ] Revisar el mecanismo de sesión. Para un sistema clínico, evaluar una sesión de servidor o un intermediario del mismo origen con cookie `HttpOnly` y `Secure`, protección CSRF y revocación. Validar el comportamiento entre dominios y con las políticas de cookies de los navegadores antes de migrar. [Gestión de sesiones de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [ ] Ejecutar pruebas de seguridad y accesibilidad en el entorno real, incluida una revisión con lectores de pantalla. Conservar evidencia del funcionamiento de HTTPS, CORS, permisos, backups y rutas privadas.
