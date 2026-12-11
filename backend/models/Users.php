<?php
declare(strict_types=1);

function userByEmail(string $email): array|false
{
    $query = database()->prepare(
        'SELECT id_usuario, nombre, email, rol, activo, password_hash FROM usuarios WHERE email = ?',
    );
    $query->execute([$email]);
    return $query->fetch(PDO::FETCH_ASSOC);
}

function userById(int $id): array|false
{
    $query = database()->prepare(
        'SELECT id_usuario, nombre, email, rol, activo FROM usuarios WHERE id_usuario = ?',
    );
    $query->execute([$id]);
    return $query->fetch(PDO::FETCH_ASSOC);
}

function publicUser(array $user): array
{
    return [
        'id_usuario' => (int) $user['id_usuario'],
        'nombre' => $user['nombre'],
        'email' => $user['email'],
        'rol' => $user['rol'],
        'activo' => (bool) $user['activo'],
    ];
}
