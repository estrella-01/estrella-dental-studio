# Fase 6 · Pacientes, tratamientos y asignaciones

## Arquitectura

- `src/services/patients.ts`, `treatments.ts` y `assignments.ts` definen los tres recursos y comparten las operaciones REST de `services/records.ts` y la instancia Axios existente. Cada lectura o escritura envía el JWT vigente.
- `src/types/records.ts` distingue los datos que devuelve la API, los valores de formularios y los cuerpos de escritura. `src/utils/recordValidation.ts` valida los campos antes del envío y normaliza los importes como cadenas decimales.
- `src/pages/records/` contiene las pantallas de los tres módulos. `src/components/records/` comparte tabla, filtros, edición, campos, detalles y confirmación de borrado. `src/hooks/useRecordRequest.ts` cancela lecturas al salir de la vista, maneja errores y evita envíos simultáneos del mismo formulario.
- Las rutas de `/admin` y `/consulta` reutilizan las mismas pantallas. El administrador dispone de `/{módulo}/nuevo` y `/{módulo}/{id}/editar`. El invitado puede listar y abrir `/{módulo}/{id}` bajo `/consulta`. Las rutas de mutación se protegen en React Router y la API valida los permisos en cada petición.
- `src/styles/_records.scss` utiliza los tokens del Design System. En pantallas estrechas, cada fila se presenta como una tarjeta con etiquetas de campo.

## Funcionalidades y decisiones

| Módulo | Funcionalidades |
| --- | --- |
| Pacientes | Búsqueda por nombre, apellido, CI y correo. Orden por nombre, apellido o fecha de registro. Detalle personal e historial enlazado a cada asignación. |
| Tratamientos | Búsqueda por nombre, filtro activo/inactivo, duración en minutos, precio en bolivianos y estado con texto. |
| Asignaciones | Búsqueda por paciente o tratamiento, filtro por estado, detalle relacionado y edición del estado, fechas, precio y observaciones. |

Los listados usan páginas locales de ocho registros porque la API actual entrega la colección completa. El historial del paciente se obtiene filtrando las asignaciones de la API y asociándolas al catálogo de tratamientos del mismo esquema.

Los estados persistidos son `pendiente`, `en_proceso`, `completado` y `cancelado`. La interfaz muestra «Completada» y «Cancelada» para los dos últimos. Al crear una asignación, el precio del catálogo se sugiere hasta que el usuario personaliza el importe. Al editar se conserva el precio acordado y se puede volver a aplicar el precio del catálogo. El estado se actualiza desde el formulario de edición mediante el PUT completo del contrato vigente.

MariaDB decide la unicidad del CI y protege las referencias históricas. Un conflicto 409 muestra su causa en el formulario o en el modal de eliminación. El editor conserva los datos ante un rechazo. El precio admite hasta dos decimales y se envía como texto con punto decimal. El dashboard vuelve a consultar la API al regresar a su ruta.

## Pruebas reales

Se ejecutaron `npm --prefix frontend run lint` y `npm --prefix frontend run build`. Se probó la compilación en Vite Preview con Chrome 158 y Playwright Core, usando la API PHP y MariaDB locales. La prueba se ejecutó con las cuentas ficticias de la fase 2.

| Prueba | Resultado observado |
| --- | --- |
| Pacientes | Alta, detalle, edición y borrado. Búsquedas por los cuatro campos, orden por apellido, paginación y resultado vacío de búsqueda. |
| Validaciones y unicidad | Campos obligatorios, correo inválido y CI duplicado. El 409 conservó los datos introducidos. |
| Tratamientos | Alta, detalle, edición y borrado. Búsqueda por nombre, filtro activo/inactivo y rechazo de precio negativo y duración cero. |
| Asignaciones | Alta, detalle, edición y borrado. Selección de referencias existentes, sugerencia y ajuste de precio, validación de fechas, búsqueda por ambas referencias y filtro por estado. |
| Historial e integridad | El tratamiento temporal apareció en el historial del paciente. La API devolvió 409 al intentar eliminar por separado el paciente y el tratamiento mientras la asignación existía. |
| Dashboard | Reflejó el paciente y la asignación adicionales al regresar, incluido el cambio a completada. Tras borrar, recuperó 10 pacientes, 8 tratamientos activos y 16 asignaciones, con 8 completadas. |
| Invitado | Acceso al listado, filtros y detalle. Se comprobaron 12 entradas directas a formularios administrativos o de escritura que redirigieron a 403. |
| Conexión | Se interrumpió la lectura de pacientes desde Chrome. La interfaz mostró el fallo y recuperó el listado mediante reintento. |
| Diseño | Comprobación a 1440, 768, 390 y 320 px. Sin desbordamiento horizontal ni errores de consola inesperados. |

Los registros temporales se identificaron con un marcador único y se eliminaron en orden de dependencias. Se compararon los listados completos antes y después, con coincidencia de las filas originales. La base no se vació para probar estados vacíos. Se comprobó el filtrado sin resultados y el historial vacío de un paciente nuevo. Los contadores autoincrementales pueden avanzar al crear registros temporales aunque estos ya se hayan eliminado.

El uso de paginación local y las lecturas de colecciones relacionadas suponen que los volúmenes son adecuados para la demostración. La API actual carece de paginación de servidor y de un endpoint de historial por paciente.

## Capturas

- [Listado de pacientes](capturas/fase-6/pacientes.jpg)
- [Registro de paciente](capturas/fase-6/registro-paciente.jpg)
- [Detalle e historial del paciente](capturas/fase-6/historial-paciente.jpg)
- [Listado de tratamientos](capturas/fase-6/tratamientos.jpg)
- [Listado de asignaciones](capturas/fase-6/asignaciones.jpg)
- [Registro de asignación](capturas/fase-6/registro-asignacion.jpg)
- [Vista de invitado](capturas/fase-6/vista-invitado.jpg)
- [Adaptación móvil](capturas/fase-6/movil.jpg)
