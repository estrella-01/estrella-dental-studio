# Fase 3 · Backend PHP y API REST

## Arquitectura

- `public/index.php` actúa como punto de entrada HTTP y router para el servidor integrado. Solo `public/` es la raíz pública.
- `config/` carga el entorno local y crea la conexión PDO de forma diferida. Usa UTF-8, consultas preparadas nativas y excepciones PDO.
- `routes/` define las rutas y los campos editables. `controllers/` valida las solicitudes. `models/` consulta y escribe en MariaDB. Los valores editables se validan antes de llegar a las consultas y el modelo toma los nombres SQL de definiciones internas.
- `middleware/` verifica el Bearer JWT con HS256. Cada petición protegida consulta el usuario activo y su rol actual en MariaDB. La vigencia predeterminada es una hora.
- `utils/` centraliza el formato JSON, CORS y las validaciones comunes. Las restricciones de MariaDB son la última comprobación ante duplicados o referencias en conflicto. La API devuelve HTTP 409 para esos casos.
- Las respuestas privadas usan `Cache-Control: no-store`. Los perfiles se generan con una lista explícita de campos y las respuestas de error omiten detalles internos de PHP y PDO.

## Dependencias y ejecución

Se verificó con PHP **8.5.13**, MariaDB **10.11.19**, Composer **2.11.4** y `firebase/php-jwt` **7.3.0**. Composer no estaba en PATH. Se descargó el PHAR oficial, se verificó su SHA-256 y se guardó localmente bajo `backend/.composer/`. La instalación usó `-d extension=zip` para el proceso de Composer porque ZIP no estaba habilitado en la configuración de PHP. `composer.lock` fija la versión de la biblioteca. `check-platform-reqs` pasó y `composer audit --locked` no encontró avisos de seguridad en las dependencias instaladas. [Composer](https://getcomposer.org/download/) · [firebase/php-jwt](https://packagist.org/packages/firebase/php-jwt)

La configuración y el comando de arranque están en el [README](../README.md#api-php-local). La referencia HTTP está en [API REST](api.md).

## Pruebas realizadas

Se ejecutó `php -l` sobre los archivos PHP propios y `node backend/tests/api-smoke.mjs` con el PHP de XAMPP y las variables de conexión suministradas al proceso. La prueba inicia un servidor temporal en loopback para hacer solicitudes HTTP reales y lo cierra al terminar.

| Caso | Resultado |
| --- | --- |
| Salud y conexión a MariaDB | HTTP 200. |
| Login y perfil de administrador e invitado | HTTP 200 y rol esperado en ambos. |
| Contraseña incorrecta, token ausente, inválido, con firma alterada o expirado | HTTP 401. |
| CRUD de los tres recursos como administrador | HTTP 201 al crear, 200 en lectura, actualización y borrado, 404 al consultar tras borrar. |
| Consultas de lista y detalle como invitado | HTTP 200 en los tres recursos. |
| POST, PUT y DELETE como invitado | HTTP 403 en los tres recursos. |
| Campos faltantes, fecha, correo, longitud, precio, duración y estado inválidos | HTTP 400. |
| CI duplicado, paciente inexistente y borrado de padre con historial | HTTP 409. Se verificó la restricción en paciente y en tratamiento. |
| Orígenes CORS | El preflight permitió el origen configurado con HTTP 204. Un origen diferente recibió HTTP 403. |
| Dashboard | HTTP 200. Reflejó los registros temporales y recuperó los totales iniciales tras borrarlos. |

Se comprobaron **66 respuestas HTTP**. La suite eliminó primero la asignación temporal y luego sus dos registros referenciados. Las listas completas de pacientes, tratamientos y asignaciones coincidieron antes y después. MariaDB conserva el avance normal de los contadores `AUTO_INCREMENT`. El dashboard final devolvió 10 pacientes, 8 tratamientos activos de 8, y 16 asignaciones (4 pendientes, 2 en proceso, 8 completadas y 2 canceladas).

Para repetir la suite, usa la base de demostración de la fase 2 con MariaDB activo. El script requiere `DB_USER` en el entorno del proceso y admite `DB_PASSWORD`, `DB_PORT` y `ESTRELLA_PHP`. Usa Node.js 24 y las cuentas ficticias documentadas. Si una contraseña de conexión es necesaria, pásala al proceso mediante tu entorno local.

El servidor integrado y las credenciales de demostración se destinan al desarrollo local. Las listas devuelven todos los registros y el login no incorpora limitación de intentos en esta fase.
