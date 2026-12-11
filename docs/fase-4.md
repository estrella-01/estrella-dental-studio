# Fase 4 · Design System y landing

## Implementación

- `/` reúne presentación, servicios, filosofía de atención, beneficios, preguntas frecuentes, horarios y contacto demostrativo.
- `/login` presenta una vista provisional con los controles deshabilitados. La ruta comodín muestra la página 404 de React Router.
- La navegación comparte cabecera y pie, incluye menú móvil, acceso por teclado y enlaces a secciones que mueven el foco al destino.
- React Helmet Async configura el título, la descripción, Open Graph y las directivas de robots por ruta. La API y la landing se ejecutan de forma independiente.
- El [Design System](design-system.md) documenta tokens, componentes, variantes y estados.

## Recursos visuales y procedencia

Las imágenes de estilo fotográfico fueron generadas para el proyecto con la herramienta integrada de generación de imágenes de OpenAI. Representan un entorno y una persona ilustrativos. Se almacenan localmente en WebP y suman 109 562 bytes. Se documentan como salida generada según las condiciones de uso aplicables, sin atribuirles una licencia de banco de imágenes. [Términos de uso de OpenAI](https://openai.com/policies/row-terms-of-use/)

| Archivo | Dimensiones | Tamaño |
| --- | --- | ---: |
| `frontend/public/sonrisa.webp` | 960 × 1200 | 78 300 B |
| `frontend/public/consultorio.webp` | 960 × 720 | 31 262 B |
| `frontend/public/estrella.svg` | Vista SVG 64 × 64 | Logotipo original del proyecto. |

Prompts utilizados en el modo integrado de ImageGen:

- `sonrisa.webp` · Photorealistic professional editorial photo for Bolivian dental studio website hero, vertical 4:5 portrait. An approachable smiling young adult Latina woman with dark brown hair pulled back, pale blue collared blouse, naturally smiling candidly looking slightly toward camera. Head and upper chest, face mostly upper center, generous breathing room. Soft daylight in warm white minimalist dental studio, softly blurred white dental lamp and ice blue upholstery in background. Beautiful natural skin texture, authentic inclusive dental wellness campaign. Soft warm whites and powder blues, no purple, no graphics, text, borders or watermark.
- `consultorio.webp` · Photorealistic editorial landscape 4:3 photograph for Estrella dental studio philosophy section. Modern minimalist dental treatment room, powder ice-blue upholstered dental chair, parked clean dental lamp and white equipment, soft daylight through large frosted window, warm white walls and subtle pale wood cabinetry, very quiet architectural composition. No people, no text, logos or watermark.

## Verificación

`npm --prefix frontend run lint` terminó sin avisos y `npm --prefix frontend run build` completó TypeScript y el empaquetado de Vite. Se probó la compilación servida localmente desde Vite Preview con Chrome 158 y Playwright Core. Playwright y Sharp se usaron desde una carpeta temporal.

| Vista | Tamaño CSS | Captura |
| --- | --- | --- |
| Escritorio | 1440 × 1000 | [Escritorio](capturas/escritorio.jpg) |
| Tablet | 768 × 1024 | [Tablet](capturas/tablet.jpg) |
| Móvil | 390 × 844 | [Móvil](capturas/movil.jpg) |
| Ancho reducido | 320 × 740 | Comprobación de desbordamiento e interacción. |

- Se probaron navegación y foco de enlaces a secciones, apertura del menú móvil por teclado y cierre con Escape.
- Se probaron acordeones con teclado, apertura y cierre del modal, devolución de foco, acceso al login provisional y ruta inexistente con enlace al inicio.
- Se verificaron los títulos dinámicos, la descripción, la imagen Open Graph, `robots.txt`, el favicon, la carga de ambas fotos y el comportamiento con movimiento reducido.
- Se comprobó la ausencia de desbordamiento horizontal en las tres vistas en los cuatro anchos. Durante las pruebas no se detectaron errores de consola ni fallos de carga.
- En una vista temporal se probaron escritura y error de `Input`, selección en `Select`, el estado ocupado de `Button` y la etiqueta accesible de `Spinner`.

El login visual y el contacto siguen en modo demostrativo. La página 404 funciona por enrutamiento de cliente, por lo que Vite Preview entrega el HTML de la SPA con HTTP 200 en una ruta desconocida. Las pruebas visuales se realizaron en Chrome, sin una auditoría completa con lectores de pantalla.
