<?php
declare(strict_types=1);

function dashboard(): array
{
    $totals = database()->query(
        "SELECT (SELECT COUNT(*) FROM pacientes) AS pacientes,
                (SELECT COUNT(*) FROM tratamientos) AS tratamientos,
                (SELECT COUNT(*) FROM tratamientos WHERE activo = 1) AS tratamientos_activos,
                COUNT(*) AS asignaciones,
                COUNT(CASE WHEN estado = 'pendiente' THEN 1 END) AS pendiente,
                COUNT(CASE WHEN estado = 'en_proceso' THEN 1 END) AS en_proceso,
                COUNT(CASE WHEN estado = 'completado' THEN 1 END) AS completado,
                COUNT(CASE WHEN estado = 'cancelado' THEN 1 END) AS cancelado
         FROM paciente_tratamiento",
    )->fetch(PDO::FETCH_ASSOC);
    $totals = array_map('intval', $totals);
    $states = array_intersect_key($totals, array_flip(ASSIGNMENT_STATES));
    return array_diff_key($totals, $states) + ['por_estado' => $states];
}
