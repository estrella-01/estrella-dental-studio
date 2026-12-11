<?php
declare(strict_types=1);

use Firebase\JWT\JWT;

function login(): void
{
    $input = jsonBody();
    $email = validateValue('email', 'email', 254, $input['email'] ?? null);
    $password = $input['password'] ?? null;
    if (!is_string($password) || $password === '' || strlen($password) > 1024 || str_contains($password, "\0")) {
        invalidField('password', 'formato inválido');
    }

    limitLoginAttempts();
    $user = userByEmail($email);
    // A bcrypt check also runs for unknown accounts to avoid an immediate timing shortcut.
    $hash = $user['password_hash'] ?? '$2y$12$EUoKZDZZIe43sdM0ChdLm.XtNyDO9JBL1dcOzD8gb7u6rOlq8K2MC';
    $valid = password_verify($password, $hash);
    if (!$user || !(bool) $user['activo'] || !$valid
        || (password_get_info($hash)['algoName'] === 'bcrypt' && strlen($password) > 72)) {
        throw new ApiError(401, 'Correo o contraseña incorrectos.');
    }

    $ttl = filter_var(envValue('JWT_TTL_SECONDS', '3600'), FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 86400],
    ]);
    if ($ttl === false) {
        throw new OperationalError('JWT_TTL_SECONDS must be between 1 and 86400');
    }
    $now = time();
    $token = JWT::encode([
        'iss' => TOKEN_ISSUER,
        'sub' => (string) $user['id_usuario'],
        'iat' => $now,
        'exp' => $now + $ttl,
    ], jwtSecret(), 'HS256');
    respond(['token' => $token, 'token_type' => 'Bearer', 'expires_in' => $ttl, 'user' => publicUser($user)]);
}
