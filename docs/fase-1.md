# Fase 1 · Base del proyecto

## Versiones instaladas

| Dependencia | Versión |
| --- | --- |
| Node.js | 24.19.0 |
| npm | 11.17.0 |
| React y React DOM | 19.3.1 |
| TypeScript | 7.0.2 |
| Vite | 8.4.2 |
| @vitejs/plugin-react | 6.3.1 |
| React Router DOM | 7.18.7 |
| Axios | 1.22.0 |
| React Helmet Async | 3.2.0 |
| Lucide React | 1.89.0 |
| Sass | 1.109.0 |
| Oxlint | 1.97.0 |
| @types/node | 24.19.5 |
| @types/react | 19.3.3 |
| @types/react-dom | 19.3.0 |

## Decisiones iniciales

- La plantilla oficial `react-ts` de create-vite 9.4.0 proporciona la configuración de TypeScript, Vite y Oxlint. Los tipos de Node se alinearon con Node 24. El archivo `frontend/package-lock.json` fija el árbol de dependencias para `npm ci`.
- React Router usa una única ruta pública. La pantalla provisional comprueba el arranque, los estilos y un icono decorativo de Lucide. React Helmet Async administra la descripción del documento.
- SCSS concentra la paleta en `src/styles/_tokens.scss`. Inter y Plus Jakarta Sans se solicitan a Google Fonts y cuentan con fuentes alternativas del sistema.
- Axios está instalado para la futura API REST. Los ejemplos de entorno documentan los nombres de configuración del frontend y del backend. Las carpetas vacías se conservan mediante archivos `.gitkeep`.
- PHP, MySQL o MariaDB en XAMPP, JWT con roles administrador e invitado, las pantallas definitivas y el despliegue del frontend en Vercel quedan para fases posteriores.

## Verificación local

La instalación se realizó con `--strict-peer-deps --engine-strict`. `npm ls --depth=0`, `npm run lint` y `npm run build` finalizaron correctamente. El servidor Vite respondió HTTP 200 para el HTML, el módulo de entrada, la página provisional y los estilos SCSS procesados.

npm informó que el script de instalación de `@parcel/watcher` no estaba autorizado en su configuración de scripts. La compilación y la prueba del servidor pasaron sin conceder ese permiso.
