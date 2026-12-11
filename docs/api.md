# API REST de Estrella Dental Studio

URL base local `http://127.0.0.1:8000/api`.

Envía JSON en las escrituras y usa `Authorization: Bearer <token>` en las rutas privadas. Los importes se devuelven como cadenas decimales para conservar su precisión en bolivianos. El cuerpo de una respuesta correcta usa `data` y el de un error usa `error.message`.

## Endpoints

| Método y ruta bajo `/api` | Acceso | Respuesta |
| --- | --- | --- |
| `GET /health` | Público | Estado de la API y conexión MariaDB. |
| `POST /auth/login` | Público | Token Bearer, vigencia en segundos y perfil. |
| `GET /auth/me` | Admin e invitado | Perfil actual. |
| `GET /dashboard` | Admin e invitado | Totales de pacientes, tratamientos, tratamientos activos y asignaciones por estado. |
| `GET /pacientes`, `/tratamientos`, `/asignaciones` | Admin e invitado | Lista ordenada por ID. |
| `GET /{recurso}/{id}` | Admin e invitado | Registro por ID. |
| `POST /{recurso}` | Admin | Crea un registro y lo devuelve con HTTP 201. |
| `PUT /{recurso}/{id}` | Admin | Reemplaza los campos editables y devuelve el registro. |
| `DELETE /{recurso}/{id}` | Admin | Devuelve el identificador eliminado. |

`{recurso}` corresponde a `pacientes`, `tratamientos` o `asignaciones`. El servidor asigna los identificadores primarios y las fechas de creación. En PUT se deben enviar todos los campos obligatorios. Los opcionales omitidos se guardan como `null`.

## Campos de escritura

| Recurso | Campos obligatorios | Campos opcionales en POST |
| --- | --- | --- |
| Pacientes | `nombres`, `apellidos`, `ci`, `fecha_nacimiento` | `telefono`, `email`, `direccion` |
| Tratamientos | `nombre`, `descripcion`, `precio`, `duracion_minutos` | `activo` (por defecto 1, obligatorio en PUT) |
| Asignaciones | `id_paciente`, `id_tratamiento`, `fecha_inicio`, `precio_acordado` | `fecha_fin`, `observaciones`, `estado` (por defecto `pendiente`, obligatorio en PUT) |

Las fechas usan `AAAA-MM-DD`. La fecha de nacimiento no admite fechas futuras y la fecha de fin no puede ser anterior al inicio. Envía los precios como cadenas, por ejemplo `"180.00"`, con hasta ocho enteros y dos decimales. `activo` admite booleanos o 0/1, los identificadores enviados en JSON son enteros positivos y la duración va de 1 a 65535 minutos. Los estados válidos son `pendiente`, `en_proceso`, `completado` y `cancelado`.

## Ejemplos

```http
GET /api/health
```

```json
{"data":{"status":"ok","database":"ok"}}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":"admin@estrella-dental.example","password":"EstrellaAdminDemo!2026"}
```

```json
{
  "data": {
    "token": "<JWT>",
    "token_type": "Bearer",
    "expires_in": 3600,
    "user": {"id_usuario":1,"nombre":"Administración Demo","email":"admin@estrella-dental.example","rol":"admin","activo":true}
  }
}
```

```http
GET /api/auth/me
Authorization: Bearer <JWT>
```

```http
POST /api/pacientes
Authorization: Bearer <JWT de admin>
Content-Type: application/json

{"nombres":"Paciente","apellidos":"Ficticio","ci":"EJEMPLO-101","fecha_nacimiento":"1995-03-12"}
```

```http
PUT /api/tratamientos/<id>
Authorization: Bearer <JWT de admin>
Content-Type: application/json

{"nombre":"Profilaxis","descripcion":"Limpieza profesional","precio":"180.00","duracion_minutos":45,"activo":true}
```

```http
POST /api/asignaciones
Authorization: Bearer <JWT de admin>
Content-Type: application/json

{"id_paciente":1,"id_tratamiento":2,"fecha_inicio":"2026-12-10","precio_acordado":"170.00"}
```

```http
DELETE /api/asignaciones/<id>
Authorization: Bearer <JWT de admin>
```

```http
GET /api/dashboard
Authorization: Bearer <JWT>
```

```json
{"data":{"pacientes":10,"tratamientos":8,"tratamientos_activos":8,"asignaciones":16,"por_estado":{"pendiente":4,"en_proceso":2,"completado":8,"cancelado":2}}}
```

### Errores

| Código | Motivo |
| --- | --- |
| 400 | JSON, campo o identificador inválido. |
| 401 | Credenciales incorrectas, token ausente, inválido o expirado, o usuario inactivo. |
| 403 | El rol o el origen CORS no permite el acceso. |
| 404 | Ruta o registro inexistente. |
| 405 | Método no permitido en la ruta. |
| 409 | CI duplicado, referencia inexistente o intento de borrar un registro con historial. |
| 415 | La petición con cuerpo debe usar `application/json`. |
| 429 | Límite de intentos de login. Consulta la cabecera `Retry-After` para saber cuántos segundos esperar. |
| 500 | Error interno o de conexión. |

```json
{"error":{"message":"El registro tiene historial asociado y no puede eliminarse."}}
```

Las pruebas HTTP y sus resultados están en [Fase 3](fase-3.md). Las cuentas de demostración son exclusivamente locales y están documentadas en [Fase 2](fase-2.md).
