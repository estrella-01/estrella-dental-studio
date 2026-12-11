<?php
declare(strict_types=1);

function handleResource(string $name, string $method, ?string $rawId): void
{
    $user = authenticate();
    $allowed = $rawId === null ? ['GET', 'POST'] : ['GET', 'PUT', 'DELETE'];
    if (!in_array($method, $allowed, true)) {
        header('Allow: ' . implode(', ', $allowed));
        throw new ApiError(405, 'Método no permitido.');
    }
    if ($method !== 'GET') {
        requireRole($user, 'admin');
    }

    if ($rawId !== null && (!preg_match('/^[1-9]\d{0,9}$/D', $rawId) || (int) $rawId > MAX_ID)) {
        throw new ApiError(400, 'Identificador inválido.');
    }
    $id = $rawId === null ? null : (int) $rawId;

    [$table, $idColumn, $rules] = RESOURCES[$name];
    $resource = new Resource(database(), $table, $idColumn);
    if ($method === 'GET') {
        respond($id === null ? $resource->all() : $resource->find($id));
        return;
    }
    if ($method === 'DELETE') {
        $resource->delete($id);
        respond([$idColumn => $id]);
        return;
    }

    $input = jsonBody();
    if ($method === 'POST') {
        $input += match ($name) {
            'tratamientos' => ['activo' => 1],
            'asignaciones' => ['estado' => 'pendiente'],
            default => [],
        };
    }
    $values = validateFields($input, $rules);
    if ($name === 'pacientes' && $values['fecha_nacimiento'] > gmdate('Y-m-d')) {
        invalidField('fecha_nacimiento', 'no puede ser futura');
    }
    if ($name === 'asignaciones' && $values['fecha_fin'] !== null
        && $values['fecha_fin'] < $values['fecha_inicio']) {
        invalidField('fecha_fin', 'no puede ser anterior a fecha_inicio');
    }

    respond($resource->save($values, $id), $method === 'POST' ? 201 : 200);
}
