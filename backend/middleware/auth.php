<?php
declare(strict_types=1);

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

const TOKEN_ISSUER = 'estrella-dental-api';

function jwtSecret(): string
{
    $secret = envValue('JWT_SECRET');
    if (strlen($secret) < 32) {
        throw new OperationalError('JWT_SECRET is missing or shorter than 32 bytes');
    }
    return $secret;
}

function authenticate(): array
{
    $authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (strlen($authorization) > 4103 || !preg_match(
        '/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/iD',
        $authorization,
        $match,
    )) {
        throw new ApiError(401, 'Se requiere un token Bearer.');
    }

    $key = new Key(jwtSecret(), 'HS256');
    try {
        $claims = JWT::decode($match[1], $key);
    } catch (UnexpectedValueException | DomainException) {
        throw new ApiError(401, 'Token inválido o expirado.');
    }

    $subject = $claims->sub ?? null;
    if (($claims->iss ?? null) !== TOKEN_ISSUER || !is_int($claims->exp ?? null)
        || !is_int($claims->iat ?? null) || $claims->iat < 0 || $claims->iat > time()
        || $claims->exp <= $claims->iat || $claims->exp - $claims->iat > 86400
        || !is_string($subject) || !preg_match('/^[1-9]\d{0,9}$/D', $subject)
        || (int) $subject > MAX_ID) {
        throw new ApiError(401, 'Token inválido.');
    }
    $user = userById((int) $subject);
    if (!$user || !(bool) $user['activo']) {
        throw new ApiError(401, 'Usuario no disponible.');
    }
    return publicUser($user);
}

function requireRole(array $user, string $role): void
{
    if ($user['rol'] !== $role) {
        throw new ApiError(403, 'Tu rol no permite realizar esta operación.');
    }
}
