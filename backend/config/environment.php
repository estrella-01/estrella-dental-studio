<?php
declare(strict_types=1);

function loadEnvironment(string $path): void
{
    if (!is_file($path)) {
        return;
    }

    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        throw new RuntimeException('Invalid environment file');
    }
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }
        if (!preg_match('/^([A-Z][A-Z0-9_]*)=(.*)$/D', $line, $parts)) {
            throw new RuntimeException('Invalid environment file');
        }
        [, $name, $value] = $parts;
        if (getenv($name) === false) {
            putenv($name . '=' . $value);
        }
    }
}

function envValue(string $name, string $default = ''): string
{
    $value = getenv($name);
    return $value === false ? $default : $value;
}


function productionMode(): bool
{
    return match (envValue('APP_ENV', 'local')) {
        'local' => false,
        'production' => true,
        default => throw new RuntimeException('Invalid application environment'),
    };
}

function allowedOrigins(): array
{
    return array_values(array_filter(array_map('trim', explode(',', envValue('CORS_ALLOWED_ORIGINS')))));
}

function validateProductionSettings(): void
{
    if (!productionMode()) {
        return;
    }

    jwtSecret();
    $user = trim(envValue('DB_USER'));
    if ($user === '' || strtolower($user) === 'root' || envValue('DB_PASSWORD') === '') {
        throw new RuntimeException('A dedicated database account is required in production');
    }
    $origins = allowedOrigins();
    if ($origins === []) {
        throw new RuntimeException('Production CORS origins are required');
    }
    foreach ($origins as $origin) {
        $url = parse_url($origin);
        if (filter_var($origin, FILTER_VALIDATE_URL) === false || ($url['scheme'] ?? null) !== 'https'
            || array_diff(array_keys($url), ['scheme', 'host', 'port']) !== []) {
            throw new RuntimeException('Production CORS origins must be HTTPS origins');
        }
    }
}
