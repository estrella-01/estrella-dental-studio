<?php
declare(strict_types=1);

const ASSIGNMENT_STATES = ['pendiente', 'en_proceso', 'completado', 'cancelado'];
const MAX_ID = 4294967295;

function invalidField(string $field, string $reason): never
{
    throw new ApiError(400, "Campo $field: $reason.");
}

function validateFields(array $input, array $rules): array
{
    $extra = array_diff_key($input, $rules);
    if ($extra !== []) {
        throw new ApiError(400, 'El cuerpo contiene campos desconocidos.');
    }

    $values = [];
    foreach ($rules as $name => [$type, $limit, $optional]) {
        if (!$optional && !array_key_exists($name, $input)) {
            invalidField($name, 'es obligatorio');
        }
        $value = $input[$name] ?? null;
        if ($optional && $value === null) {
            $values[$name] = null;
            continue;
        }
        $values[$name] = validateValue($name, $type, $limit, $value);
    }
    return $values;
}

function validateValue(string $name, string $type, int $limit, mixed $value): mixed
{
    if ($type === 'integer') {
        if (!is_int($value) || $value < 1 || $value > $limit) {
            invalidField($name, "debe ser un entero entre 1 y $limit");
        }
        return $value;
    }
    if ($type === 'active') {
        if (!in_array($value, [true, false, 0, 1], true)) {
            invalidField($name, 'debe ser booleano o 0/1');
        }
        return (int) $value;
    }
    if ($type === 'money') {
        if (!is_string($value) && !is_int($value) && !is_float($value)) {
            invalidField($name, 'debe ser un importe válido');
        }
        if (!preg_match('/^\d{1,8}(?:\.\d{1,2})?$/D', (string) $value)) {
            invalidField($name, 'debe ser un importe no negativo con hasta dos decimales');
        }
        return (string) $value;
    }
    if (!is_string($value)) {
        invalidField($name, 'debe ser texto');
    }
    $value = trim($value);
    if ($value === '' || mb_strlen($value) > $limit || str_contains($value, "\0")) {
        invalidField($name, "debe tener entre 1 y $limit caracteres válidos");
    }
    if (in_array($name, ['descripcion', 'observaciones'], true) && strlen($value) > 65535) {
        invalidField($name, 'supera el tamaño permitido');
    }

    $valid = match ($type) {
        'date' => preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $value, $parts)
            && (int) $parts[1] >= 1000 && checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1]),
        'email' => filter_var($value, FILTER_VALIDATE_EMAIL) !== false,
        'phone' => (bool) preg_match('/^\+?[0-9 ()-]*[0-9][0-9 ()-]*$/D', $value),
        'state' => in_array($value, ASSIGNMENT_STATES, true),
        default => true,
    };
    if (!$valid) {
        invalidField($name, 'formato o valor inválido');
    }
    return $value;
}
