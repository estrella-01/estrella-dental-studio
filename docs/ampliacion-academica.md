# Ampliación académica de Estrella Dental Studio

## Rutas y comportamiento

| Ruta | Acceso | Contenido |
| --- | --- | --- |
| `/faq` | Público | Cinco preguntas del ejercicio, con los textos solicitados. |
| `/admin/estadisticas` | Administrador | Cuatro indicadores y distribución real por estado. |
| `/consulta/estadisticas` | Invitado | Los mismos indicadores y gráficos en el panel de solo lectura. |

La navegación pública enlaza a la página FAQ. La landing mantiene sus cuatro preguntas clínicas y comparte el componente nativo `Accordion`, basado en `details` y `summary`. Las rutas de estadísticas reutilizan el control de sesión y rol, y el enlace lateral se muestra en ambos paneles. Los dashboards originales permanecen en `/admin` y `/consulta`.

La página de estadísticas reutiliza Axios, la sesión JWT, el hook de consulta y `GET /api/dashboard`. La dona calcula los porcentajes sobre la suma de los conteos de los cuatro estados. Las barras usan las cantidades originales y la leyenda textual presenta cantidades y porcentajes. Los gráficos se cargan con la ruta privada y sus elementos visuales tienen una alternativa textual. La vista incluye carga, error con reintento y un mensaje cuando la API devuelve cero asignaciones.

## Archivos

| Archivo | Cambio |
| --- | --- |
| `frontend/src/components/ui/Accordion.tsx` | Acordeón reutilizable. |
| `frontend/src/pages/FaqPage.tsx` | Página pública y contenido del ejercicio. |
| `frontend/src/pages/StatisticsPage.tsx` | Indicadores y estados de la consulta. |
| `frontend/src/components/statistics/AssignmentCharts.tsx` | Dona, barras y leyenda accesible. |
| `frontend/src/styles/_statistics.scss` | Estilos adaptables basados en el Design System. |
| `frontend/src/styles/main.scss` | Importa el nuevo módulo SCSS. |
| `frontend/src/pages/HomePage.tsx` | Reutiliza el acordeón con las preguntas originales. |
| `frontend/src/components/layout/SiteHeader.tsx` | Enlace público a FAQ. |
| `frontend/src/routes/AppRoutes.tsx` y `frontend/src/routes/panel.ts` | Rutas nuevas, menú y destino tras el login. |
| `frontend/package.json` y `frontend/package-lock.json` | Recharts 3.11.3, compatible con React 19. |

## Verificación local

- `npm run lint` y `npm run build` finalizaron correctamente.
- Playwright con Chrome verificó acceso público a FAQ y apertura y cierre de las cinco respuestas mediante teclado. También comprobó el acordeón original de la landing.
- El acceso directo a estadísticas sin sesión redirigió al login. Un JWT inválido también fue rechazado. El invitado obtuvo la vista 403 al intentar acceder a la ruta del administrador.
- Administrador e invitado iniciaron y cerraron sesión. En ambos casos los cuatro indicadores y los porcentajes coincidieron con la respuesta HTTP 200 de la API PHP local. Chrome mostró la dona y las barras.
- Se comprobó el reintento tras interrumpir la petición del dashboard en el navegador. Se ejecutaron pruebas de navegación hacia los dashboards originales y los listados de los tres módulos en ambos roles.
- Las nuevas vistas se revisaron sin desbordamiento horizontal a 320, 390, 768 y 1440 px. Chrome no registró excepciones de JavaScript durante el recorrido.
- El estado de cero asignaciones está previsto en la interfaz. Se conservó la base local con sus registros durante las pruebas.

## Capturas

- FAQ [escritorio](capturas-ampliacion/faq-escritorio.png) y [móvil](capturas-ampliacion/faq-movil.png).
- Estadísticas [administrador](capturas-ampliacion/estadisticas-admin.png), [invitado](capturas-ampliacion/estadisticas-invitado.png), [tablet](capturas-ampliacion/estadisticas-tablet.png) y [móvil](capturas-ampliacion/estadisticas-movil.png).
