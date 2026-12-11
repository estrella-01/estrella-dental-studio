# Design System · Estrella Dental Studio

## Identidad

**Estrella Dental Studio** · Tu sonrisa merece brillar.

| Token SCSS | Valor | Uso |
| --- | --- | --- |
| `$pastel-blue` | `#B9DFF2` | Accentos, iconos y fondo de contacto. |
| `$pastel-pink` | `#F3C5D5` | Énfasis del eslogan y distintivos. |
| `$warm-white` | `#FCFAF9` | Fondo, tarjetas y superficies de controles. |
| `$slate-blue` | `#344B60` | Texto, foco visible y acción primaria. |
| `$ice-blue` | `#EAF4F9` | Fondos de sección y estados suaves. |

Plus Jakarta Sans se usa en títulos y marca. Inter se usa en texto, controles y navegación. Las familias se solicitan a Google Fonts y cuentan con alternativas del sistema. Los tonos auxiliares de texto, líneas y error están en `frontend/src/styles/_tokens.scss`.

| Grupo | Tokens |
| --- | --- |
| Espaciado | Escala de 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4 y 6 rem. |
| Bordes | Línea de 1 px, radios de 0.65, 1.15 y 1.8 rem, y radio de píldora. |
| Profundidad | Sombra suave para tarjetas y sombra de mayor extensión en el modal. |
| Breakpoints | 36 rem para espaciar acciones, 48 rem para secciones en columnas y 64 rem para mostrar la navegación de escritorio. |

Contraste nominal del azul grisáceo sobre blanco cálido **8.69:1**, hielo **8.10:1**, celeste pastel **6.42:1** y rosa **5.93:1**. El texto secundario en blanco cálido y hielo alcanza **5.92:1** y **5.52:1**, respectivamente. Estos valores se calcularon para los pares de colores definidos, como complemento a las pruebas de teclado.

## Componentes

Los componentes viven en `frontend/src/components/ui/`. SCSS comparte los estados y mantiene la composición de la landing en una hoja separada, `_site.scss`.

| Componente | Uso |
| --- | --- |
| `Button` y `ButtonLink` | Acciones y navegación con variantes primaria, secundaria y discreta. Un botón ocupado tiene `aria-busy`, muestra un indicador y queda deshabilitado mientras carga. |
| `Input` y `Select` | Controles HTML nativos con etiqueta, ayuda o error asociados mediante ID. Admiten propiedades nativas como `required` y `disabled`. |
| `Card` | Superficie semántica `article` con borde y radio reutilizables. |
| `Badge` | Texto corto con superficie celeste o rosa según la jerarquía. |
| `Modal` | `dialog` nativo controlado con `open` y `onClose`. Admite Escape, navega dentro del diálogo y devuelve el foco al disparador. |
| `Alert` | Información local con `role="status"` o errores con `role="alert"`. |
| `Spinner` | Indicador Lucide con etiqueta opcional para tecnologías de asistencia. |
| `EmptyState` | Composición para una vista vacía y una acción opcional. Se utiliza en la página 404. |

Los controles tienen estados de foco, interacción y deshabilitado según su función. `prefers-reduced-motion` reduce giros, animaciones, transiciones y desplazamiento. Los iconos decorativos se marcan con `aria-hidden`. El logotipo de diente y estrella en `frontend/public/estrella.svg` también funciona como favicon.

Para reutilizar el sistema, importa los componentes desde `components/ui/` y aplica los tokens a través de `@use` en las hojas SCSS del nuevo módulo. `main.scss` se carga una sola vez desde el punto de entrada de React.
