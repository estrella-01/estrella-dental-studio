<?php
declare(strict_types=1);

// Rules contain the type, limit and whether the field may be omitted or null.
const RESOURCES = [
    'pacientes' => ['pacientes', 'id_paciente', [
        'nombres' => ['text', 100, false],
        'apellidos' => ['text', 100, false],
        'ci' => ['text', 30, false],
        'fecha_nacimiento' => ['date', 10, false],
        'telefono' => ['phone', 30, true],
        'email' => ['email', 254, true],
        'direccion' => ['text', 255, true],
    ]],
    'tratamientos' => ['tratamientos', 'id_tratamiento', [
        'nombre' => ['text', 120, false],
        'descripcion' => ['text', 65535, false],
        'precio' => ['money', 0, false],
        'duracion_minutos' => ['integer', 65535, false],
        'activo' => ['active', 0, false],
    ]],
    'asignaciones' => ['paciente_tratamiento', 'id', [
        'id_paciente' => ['integer', MAX_ID, false],
        'id_tratamiento' => ['integer', MAX_ID, false],
        'fecha_inicio' => ['date', 10, false],
        'fecha_fin' => ['date', 10, true],
        'estado' => ['state', 20, false],
        'observaciones' => ['text', 65535, true],
        'precio_acordado' => ['money', 0, false],
    ]],
];
