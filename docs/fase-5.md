# Fase 5 · Autenticación y panel

## Arquitectura y ejecución

`frontend/src/services/api.ts` centraliza la instancia Axios, `VITE_API_URL`, el tiempo de espera y los mensajes de error. Los servicios `auth.ts` y `dashboard.ts` usan los contratos de `types/api.ts`. Las operaciones protegidas envían el JWT en `Authorization: Bearer`.

`AuthProvider` y `useAuth` comparten el estado de autenticación. El login llama a `POST /api/auth/login`, conserva el token y dirige al panel correspondiente. Al recargar, la aplicación muestra un estado de verificación hasta recibir el perfil de `GET /api/auth/me`. Si la API no responde durante esa validación, ofrece reintentar. Una respuesta 401 descarta la sesión. Con una sesión activa, el temporizador de expiración del cliente se basa en el vencimiento del JWT ya validado por la API.

`RequireSession` protege las rutas por rol antes de montar el layout privado. El panel comparte cabecera, menú móvil, navegación activa y sidebar colapsable. El invitado está identificado como solo lectura. La API PHP sigue siendo la autoridad para los permisos.

Inicia la API y MariaDB según el [README](../README.md#api-php-local). Vite se inicia con `npm --prefix frontend run dev`. Si necesitas cambiar el destino local, define `VITE_API_URL` en `frontend/.env.local` y reinicia Vite. El destino predeterminado es `http://127.0.0.1:8000/api`.

## Rutas

| Ruta | Acceso |
| --- | --- |
| `/` | Landing pública con navegación sticky, anclas con margen y contacto de Cochabamba, Bolivia. |
| `/login` | Formulario real de acceso. Una sesión vigente abre el panel que corresponde a su rol. |
| `/admin` | Dashboard administrativo. |
| `/consulta` | Dashboard de invitado, solo lectura. |
| `/admin/{módulo}`, `/consulta/{módulo}` | Pantallas provisionales de `pacientes`, `tratamientos` y `asignaciones`, protegidas por rol. |
| `/403` | Página de acceso restringido con retorno seguro. |
| Demás rutas | Página 404 existente. |

El dashboard consulta `GET /api/dashboard` y renderiza cuatro indicadores, un gráfico con valores por estado, accesos rápidos, y estados de carga, error y ausencia de datos.

## Persistencia y límites

El navegador guarda únicamente el JWT en `sessionStorage` para conservar la sesión al recargar la misma pestaña. Esto permite iniciar el proyecto con el contrato Bearer de la API existente. El token es accesible para JavaScript de ese origen y puede quedar expuesto ante XSS. Es una solución para la fase local. Para producción se debe revisar la sesión del lado servidor o mediante un intermediario del frontend con cookies protegidas `HttpOnly`, `Secure` y una estrategia CSRF apropiada. [Gestión de sesiones de OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

El botón de cierre elimina la sesión del navegador. La API actual carece de revocación de JWT por sesión y de renovación de tokens. Un JWT copiado puede seguir siendo aceptado por el servidor hasta su vencimiento. El backend conserva las comprobaciones de firma, vencimiento, usuario activo y rol.

## Resultados verificados

`npm --prefix frontend run lint` y `npm --prefix frontend run build` finalizaron correctamente. Se ejecutó la compilación en Vite Preview desde el origen local permitido `http://127.0.0.1:5173` y se probó con Chrome 158 y Playwright Core contra el backend PHP y MariaDB locales.

| Prueba | Resultado observado |
| --- | --- |
| Login de administrador e invitado | Acceso a `/admin` y `/consulta` según el rol. |
| Formulario | Avisos de campos obligatorios, control de visibilidad de contraseña y mensaje al recibir HTTP 401 por contraseña incorrecta. |
| Entrada directa y recarga | La entrada directa privada redirigió al login. Al autenticar con un rol permitido, se recuperó la ruta solicitada. La recarga validó el perfil y mantuvo oculto el contenido privado mientras la petición estaba pendiente. |
| Sesión inválida, expiración y cierre | El backend rechazó un JWT inválido al recargar. Se comprobó el vencimiento del lado cliente adelantando el reloj de Chrome con un JWT real. Ambos casos y el cierre manual borraron el token. |
| Límites del invitado | La navegación a `/admin` terminó en `/403`. El panel no mostró controles de escritura y un POST de prueba del invitado recibió HTTP 403 del backend. |
| API no disponible | Se interrumpieron desde Chrome las solicitudes de login, perfil y dashboard sin detener la API. La interfaz mostró el error. Al restaurar la conexión, el perfil y el dashboard se recuperaron mediante reintento. |
| Datos reales | Ambos roles mostraron 10 pacientes, 8 tratamientos activos, 16 asignaciones y 8 completadas. El gráfico coincidió con la API, con 4 pendientes, 2 en proceso, 8 completadas y 2 canceladas. |
| Responsividad y navegación | Comprobaciones a 1440, 768, 390 y 320 px sin desbordamiento horizontal. Se verificaron sidebar, menú móvil, foco de las anclas bajo la navbar sticky y página 404. |
| Consola | Sin errores inesperados. Chrome registró los fallos de red y los códigos HTTP de las pruebas negativas previstas. |

El estado vacío está implementado. La base de demostración se mantuvo con sus registros originales, por lo que ese estado no se comprobó con una base vacía. Las pantallas de módulos aún no incorporan listados CRUD ni formularios.

## Capturas

- [Login](capturas/fase-5/login.jpg)
- [Dashboard administrativo](capturas/fase-5/dashboard-admin.jpg)
- [Panel de invitado](capturas/fase-5/panel-invitado.jpg)
