# Fase 7 · Auditoría y preparación para producción

## Hallazgos y cambios

| Área | Hallazgo y corrección |
| --- | --- |
| Arquitectura | La landing cargaba Axios y pantallas privadas. Se separaron los módulos privados, el login y la conexión Axios mediante importación diferida. El dashboard comparte el hook de consultas con los CRUD. Se retiraron marcadores vacíos de carpetas ya usadas y el `robots.txt` estático, que ahora genera Vite. |
| Seguridad | El login carecía de limitación de intentos. Ahora la API limita por IP con archivos compartidos entre procesos del mismo host, bloqueo exclusivo y estado fuera de `public/`. El valor inicial es 10 intentos por 60 segundos. Al superar el límite devuelve 429 y `Retry-After`. |
| JWT y API | Se acotó el formato y tamaño del Bearer y se exige una vigencia coherente de `iat` y `exp`. Se mantiene HS256 y la comprobación de usuario activo y rol en la base. La API añadió cabeceras defensivas, rechazo de tipos de contenido distintos de JSON y validación explícita de configuración de producción. |
| SEO | La descripción y Open Graph de la landing ya están en el HTML inicial. Helmet sigue cambiando los metadatos por ruta. Se prepararon canonical, sitemap y las reglas de indexación, condicionados al dominio definitivo para las referencias públicas. |
| Rendimiento | Inter y Plus Jakarta Sans se sirven localmente como WOFF2 variables con licencias incluidas, mediante Fontsource 5.3.1. Se retiraron las solicitudes de fuentes externas. El hero conserva la fotografía y añade versiones adaptativas con precarga. Se comprobó una sola solicitud del hero en la landing de escritorio. |

Los servicios revisados siguen consumiendo las respuestas REST. El dashboard y los listados se verificaron con MariaDB. El texto de marca de demostración se conserva como parte de la interfaz.

## Seguridad comprobada

- La API mantuvo las consultas preparadas nativas de PDO y el uso de nombres SQL definidos por código. Se probaron un apóstrofo en un nombre y marcas HTML en un campo de texto ficticio. El apóstrofo se conservó y React mostró las marcas como texto.
- La suite comprobó firma o expiración inválida, separación de roles, CORS con orígenes permitido y rechazado, JSON obligatorio, 429 con `Retry-After` y cabeceras `no-store`, `nosniff`, CSP y protección contra marcos. El limitador toma `REMOTE_ADDR`. Una cabecera `X-Forwarded-For` enviada por el cliente no alteró el límite.
- La API local devolvió 404 con cuerpo genérico en las comprobaciones de `.env`, configuración, autoload de Composer, contador de intentos y lockfile. Git ignora `.env`, las dependencias locales y el almacenamiento del limitador. Ninguno figuró en el índice.
- Se verificó la CSP efectiva del frontend en Chrome con la conexión a la API permitida. `npm audit` y `composer audit --locked` no reportaron avisos en las dependencias instaladas al momento de la revisión.

La persistencia en `sessionStorage` se conserva para mantener la sesión en la misma pestaña al recargar. JavaScript del mismo origen puede leer el JWT, por lo que una vulnerabilidad XSS podría exponerlo. El cierre actual elimina el JWT local y la API carece de revocación por sesión. Un servicio intermediario del mismo origen con sesión de servidor y cookie `HttpOnly` reduciría la exposición a scripts, pero requiere validar HTTPS, CSRF y comportamiento entre dominios. Con una arquitectura de cookie directamente entre sitios también serían necesarias pruebas de CORS con credenciales y políticas de cookies de terceros. [Gestión de sesiones OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

El límite de login por IP es para un solo host y puede afectar clientes que comparten red. No sustituye un límite coordinado entre instancias ni cubre intentos distribuidos contra una cuenta. El invitado es una cuenta de demostración con acceso amplio a registros ficticios. Antes de trabajar con datos personales clínicos se requieren permisos específicos y controles adicionales. [Autenticación OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

## Lighthouse y recursos

Lighthouse 13.8.0 con Chrome 158, build de Vite servido localmente, perfil móvil por defecto y configuración oficial de escritorio. Se aplicaron los mismos perfiles en ambas mediciones. Las cifras son resultados de laboratorio de una corrida por perfil y etapa.

| Perfil | Etapa | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | TBT |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Móvil | Antes | 91 | 100 | 100 | 100 | 2.94 s | 201 ms |
| Móvil | Después | 100 | 100 | 100 | 100 | 1.44 s | 66 ms |
| Escritorio | Antes | 97 | 100 | 100 | 100 | 0.63 s | 2 ms |
| Escritorio | Después | 100 | 100 | 100 | 100 | 0.33 s | 11 ms |

El archivo JS de entrada bajó de 401.38 kB a 305.97 kB, o de 129.51 kB a 98.46 kB con gzip. Los módulos, login, dashboard y Axios se descargan cuando se necesitan. El original del hero pesa 78.3 kB y las variantes de 480 y 720 px pesan 22.1 y 37.1 kB. El TBT de escritorio aumentó en esa corrida y se mantuvo bajo. El alojamiento real, los dispositivos y las redes pueden cambiar estos resultados.

- [Antes móvil](capturas/fase-7/antes-movil.html) · [Antes escritorio](capturas/fase-7/antes-escritorio.html)
- [Después móvil](capturas/fase-7/despues-movil.html) · [Después escritorio](capturas/fase-7/despues-escritorio.html)
- [Landing móvil](capturas/fase-7/landing-movil.jpg) · [Landing escritorio](capturas/fase-7/landing-escritorio.jpg)

## Accesibilidad, SEO y regresión

- axe-core reportó **0 infracciones en 9 escenarios** de Chrome, incluidos landing en dos anchos, login, ambos paneles, listado, formulario, modal y 404. Se comprobaron el salto al contenido, etiquetas, foco del modal y su devolución al cerrar con Escape, movimiento reducido y ausencia de desbordamiento a 320, 390, 768 y 1440 px. El muestreo no sustituye una auditoría completa con lectores de pantalla o navegadores alternativos. [Resultados axe](capturas/fase-7/axe.json)
- Se verificaron el idioma `es-BO`, títulos y descripciones por ruta, Open Graph, encabezados visibles, texto alternativo del hero, favicon, robots y `noindex`. La compilación de prueba con dominios reservados confirmó que canonical y sitemap incluyen solo la página pública. El build local predeterminado omite el sitemap y el canonical porque aún no hay dominio definitivo.
- `npm run lint`, `npm run build` y `php -l` pasaron. La suite HTTP verificó **78 respuestas**. Las pruebas Chrome contra la API real cubrieron altas, lecturas, ediciones y bajas de los tres recursos, conflictos 409, validaciones, dashboard, accesos del invitado y recuperación tras interrumpir la conexión. Los listados originales coincidieron después de eliminar los registros temporales.
- Se verificaron login y logout de los dos roles, persistencia al recargar, rechazo de un JWT vencido en PHP y expiración en el navegador con su reloj adelantado. También se comprobó el acceso directo protegido y la página 404. El fallback SPA todavía responde con HTML y estado HTTP 200 para URLs inexistentes. La página 404 declara `noindex`.
- Capturas de regresión [historial](capturas/fase-7/integracion/historial-paciente.jpg), [invitado](capturas/fase-7/integracion/vista-invitado.jpg) y [móvil](capturas/fase-7/integracion/movil.jpg).

## Preparación y pendientes

`frontend/vercel.json` configura el fallback SPA y las cabeceras del alojamiento previsto. El backend queda preparado para PHP con su raíz en `backend/public/`. El modo producción exige una cuenta de base dedicada, secreto configurado y orígenes HTTPS. MariaDB remota exige configurar una CA TLS.

Quedan por definir los dominios, aprovisionar el alojamiento PHP y la base remota, verificar certificados y cabeceras en el entorno real, y aplicar los controles de privacidad antes de usar datos clínicos. No se contrató alojamiento ni se realizó un despliegue. El estado de Git se revisó sin crear commits. [Lista previa al despliegue](checklist-despliegue.md)
