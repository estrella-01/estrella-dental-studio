# Fase 2 · Base de datos

El esquema `estrella_dental` se diseñó para MariaDB 10.11.19 con InnoDB y `utf8mb4_unicode_ci`. MySQL Front se usa como cliente de importación.

## Modelo relacional

| Tabla | Propósito y restricciones |
| --- | --- |
| `usuarios` | Clave primaria `id_usuario`, correo de acceso único, hash PHP de hasta 255 caracteres, rol `admin` o `invitado`, indicador `activo` de 0 o 1 y fecha de creación automática. |
| `pacientes` | Clave primaria `id_paciente`, CI único guardado como texto para conservar ceros y admitir sufijos, nombres, apellidos, fecha de nacimiento y datos de contacto opcionales. El correo de contacto puede compartirse. |
| `tratamientos` | Clave primaria `id_tratamiento`, catálogo con precio no negativo, duración positiva en minutos, indicador de actividad y fecha de creación automática. |
| `paciente_tratamiento` | Clave primaria `id`, dos claves foráneas obligatorias, fecha de inicio, fecha de fin y observaciones opcionales, estado y precio acordado. La fecha de fin debe ser igual o posterior al inicio si se registra. |

- La relación entre pacientes y tratamientos es de muchos a muchos. Cada paciente y cada tratamiento pueden aparecer en varias asignaciones. Una persona puede recibir el mismo tratamiento en ocasiones distintas.
- Las dos claves foráneas usan `RESTRICT` en borrado y actualización. MariaDB bloquea el borrado de un paciente o tratamiento que tenga historial y el cambio de sus identificadores referenciados. Un tratamiento retirado del catálogo puede marcarse inactivo.
- El precio de catálogo y el acordado se guardan en bolivianos como `DECIMAL(10,2)`. Cada asignación conserva el importe acordado aunque cambie el catálogo.
- El estado tiene cuatro valores admitidos: `pendiente`, `en_proceso`, `completado` y `cancelado`. El valor inicial es `pendiente`. La fecha de fin es opcional en todos los estados.
- Las claves primarias y únicas aportan sus propios índices. En el historial, `(id_paciente, fecha_inicio)` sirve para consultas por paciente y fecha, `(id_tratamiento)` para buscar asignaciones por tratamiento y `(estado, fecha_inicio)` para filtrar por estado y fecha.
- La colación compara correos y CI sin distinguir mayúsculas de minúsculas. El campo de hash usa ASCII con comparación binaria. Las fechas de nacimiento y asignación usan `DATE` porque se registran por día.

## Datos y cuentas de demostración local

Las contraseñas de esta tabla son públicas y se usan exclusivamente para la demostración local. Son cuentas de la futura aplicación, distintas del usuario que se configura en MySQL Front.

| Rol | Correo | Contraseña de demostración |
| --- | --- | --- |
| Administrador | `admin@estrella-dental.example` | `EstrellaAdminDemo!2026` |
| Invitado | `invitado@estrella-dental.example` | `EstrellaInvitadoDemo!2026` |

PHP generó los hashes con `password_hash`, algoritmo `PASSWORD_BCRYPT` y costo 12. Ambos se comprobaron con `password_verify`. El SQL contiene exclusivamente los hashes en la columna `password_hash`. Ese campo admite los formatos que genere PHP en fases futuras. [Manual de PHP](https://www.php.net/password-hash)

El seed carga 10 pacientes ficticios, 8 tratamientos odontológicos y 16 asignaciones. Hay 4 pendientes, 2 en proceso, 8 completadas y 2 canceladas. Los correos usan el dominio de ejemplo `.example`, los CI empiezan con `DEMO-` y los teléfonos se dejan vacíos.

## Compatibilidad e importación

Sigue el orden de [importación del README](../README.md#importación-local-con-mysql-front). El esquema está pensado para una instalación nueva. El seed usa identificadores explícitos para enlazar las filas y agrupa sus inserciones en una transacción. Las tablas se nombran con el prefijo `estrella_dental` en ambos archivos para dirigir las operaciones al esquema previsto.

## Importación verificada en MariaDB local

La conexión TCP a `127.0.0.1:3306` se verificó con el cliente `C:\xampp\mysql\bin\mysql.exe`. El servidor reportó `10.11.19-MariaDB`. Se confirmó que `estrella_dental` no existía, se ejecutó `schema.sql` y, tras su salida correcta, se ejecutó `seed.sql` una sola vez. Ambos scripts finalizaron correctamente.

| Tabla | Registros | Clave primaria |
| --- | ---: | --- |
| `usuarios` | 2 | `id_usuario` |
| `pacientes` | 10 | `id_paciente` |
| `tratamientos` | 8 | `id_tratamiento` |
| `paciente_tratamiento` | 16 | `id` |

| Estado | Asignaciones |
| --- | ---: |
| `pendiente` | 4 |
| `en_proceso` | 2 |
| `completado` | 8 |
| `cancelado` | 2 |

Las cuatro tablas usan InnoDB y `utf8mb4_unicode_ci`. Los metadatos confirmaron cuatro claves primarias, dos claves únicas (correo de usuario y CI), ocho restricciones `CHECK` y dos claves foráneas con `RESTRICT` tanto para borrado como para actualización. También se confirmaron los tres índices secundarios del historial. Las consultas devolvieron cero referencias huérfanas a pacientes o tratamientos, cero fechas de fin anteriores al inicio y cero estados inválidos.

### Consultas ejecutadas

```sql
SELECT VERSION() AS version_servidor, CURRENT_USER() AS cuenta;

-- Comprobación antes de crear el esquema. El resultado fue 0.
SELECT COUNT(*) FROM information_schema.SCHEMATA
WHERE SCHEMA_NAME = 'estrella_dental';

SELECT TABLE_NAME, ENGINE, TABLE_COLLATION
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'estrella_dental'
ORDER BY TABLE_NAME;

SELECT tc.TABLE_NAME, tc.CONSTRAINT_TYPE, tc.CONSTRAINT_NAME,
       kcu.COLUMN_NAME, kcu.REFERENCED_TABLE_NAME, kcu.REFERENCED_COLUMN_NAME,
       rc.UPDATE_RULE, rc.DELETE_RULE, cc.CHECK_CLAUSE
FROM information_schema.TABLE_CONSTRAINTS AS tc
LEFT JOIN information_schema.KEY_COLUMN_USAGE AS kcu
    ON kcu.CONSTRAINT_SCHEMA = tc.CONSTRAINT_SCHEMA
   AND kcu.TABLE_NAME = tc.TABLE_NAME AND kcu.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
LEFT JOIN information_schema.REFERENTIAL_CONSTRAINTS AS rc
    ON rc.CONSTRAINT_SCHEMA = tc.CONSTRAINT_SCHEMA
   AND rc.TABLE_NAME = tc.TABLE_NAME AND rc.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
LEFT JOIN information_schema.CHECK_CONSTRAINTS AS cc
    ON cc.CONSTRAINT_SCHEMA = tc.CONSTRAINT_SCHEMA
   AND cc.TABLE_NAME = tc.TABLE_NAME AND cc.CONSTRAINT_NAME = tc.CONSTRAINT_NAME
WHERE tc.TABLE_SCHEMA = 'estrella_dental'
ORDER BY tc.TABLE_NAME, tc.CONSTRAINT_TYPE, tc.CONSTRAINT_NAME;

SHOW INDEX FROM estrella_dental.paciente_tratamiento;

SELECT 'usuarios' AS tabla, COUNT(*) AS total FROM estrella_dental.usuarios
UNION ALL SELECT 'pacientes', COUNT(*) FROM estrella_dental.pacientes
UNION ALL SELECT 'tratamientos', COUNT(*) FROM estrella_dental.tratamientos
UNION ALL SELECT 'paciente_tratamiento', COUNT(*) FROM estrella_dental.paciente_tratamiento;

SELECT estado, COUNT(*) AS total
FROM estrella_dental.paciente_tratamiento
GROUP BY estado;

SELECT COUNT(CASE WHEN p.id_paciente IS NULL THEN 1 END) AS pacientes_huerfanos,
       COUNT(CASE WHEN t.id_tratamiento IS NULL THEN 1 END) AS tratamientos_huerfanos,
       COUNT(CASE WHEN pt.fecha_fin < pt.fecha_inicio THEN 1 END) AS fechas_invalidas,
       COUNT(CASE WHEN pt.estado NOT IN ('pendiente', 'en_proceso', 'completado', 'cancelado')
                  THEN 1 END) AS estados_invalidos
FROM estrella_dental.paciente_tratamiento AS pt
LEFT JOIN estrella_dental.pacientes AS p ON p.id_paciente = pt.id_paciente
LEFT JOIN estrella_dental.tratamientos AS t ON t.id_tratamiento = pt.id_tratamiento;
```
