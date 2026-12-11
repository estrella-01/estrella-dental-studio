<?php
declare(strict_types=1);

function rateSetting(string $name, int $default, int $max): int
{
    $value = filter_var(envValue($name, (string) $default), FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => $max],
    ]);
    if ($value === false) {
        throw new OperationalError('Invalid login rate configuration');
    }
    return $value;
}

function loginRateDirectory(): string
{
    $directory = envValue('LOGIN_RATE_DIR', dirname(__DIR__) . '/var/login-rate');
    if (!is_dir($directory) && !@mkdir($directory, 0700, true) && !is_dir($directory)) {
        throw new OperationalError('Login rate directory is unavailable');
    }
    $path = realpath($directory);
    $public = realpath(dirname(__DIR__) . '/public');
    if ($path === false || $public === false || !is_writable($path)) {
        throw new OperationalError('Invalid login rate directory');
    }
    $normalizedPath = str_replace('\\', '/', $path) . '/';
    $normalizedPublic = str_replace('\\', '/', $public) . '/';
    if (PHP_OS_FAMILY === 'Windows') {
        $normalizedPath = strtolower($normalizedPath);
        $normalizedPublic = strtolower($normalizedPublic);
    }
    if (str_starts_with($normalizedPath, $normalizedPublic)) {
        throw new OperationalError('Login rate directory must be private');
    }
    return $path;
}

function limitLoginAttempts(): void
{
    $limit = rateSetting('LOGIN_RATE_MAX', 10, 10000);
    $window = rateSetting('LOGIN_RATE_WINDOW_SECONDS', 60, 3600);
    // REMOTE_ADDR must come from the web server, never directly from a forwarding header.
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $key = hash_hmac('sha256', $ip, jwtSecret());
    $path = loginRateDirectory() . DIRECTORY_SEPARATOR . substr($key, 0, 2) . '.json';
    $handle = @fopen($path, 'c+b');
    if ($handle === false) {
        throw new OperationalError('Login rate storage is unavailable');
    }
    try {
        if (!flock($handle, LOCK_EX)) {
            throw new OperationalError('Login rate lock failed');
        }
        $content = stream_get_contents($handle);
        if ($content === false) {
            throw new OperationalError('Login rate read failed');
        }
        $entries = $content === '' ? [] : json_decode($content, true, 8, JSON_THROW_ON_ERROR);
        if (!is_array($entries)) {
            throw new OperationalError('Invalid login rate data');
        }

        $now = time();
        $entries = array_filter($entries, static fn (array $entry): bool => $entry['until'] > $now);
        $entry = $entries[$key] ?? ['attempts' => 0, 'until' => $now + $window];
        if ($entry['attempts'] >= $limit || (!isset($entries[$key]) && count($entries) >= 1024)) {
            $retry = isset($entries[$key]) ? $entry['until'] - $now : $window;
            header('Retry-After: ' . max(1, $retry));
            throw new ApiError(429, 'Demasiados intentos de inicio de sesión. Espera antes de volver a intentar.');
        }

        $entry['attempts']++;
        $entries[$key] = $entry;
        $json = json_encode($entries, JSON_THROW_ON_ERROR);
        rewind($handle);
        if (!ftruncate($handle, 0) || fwrite($handle, $json) !== strlen($json) || !fflush($handle)) {
            throw new OperationalError('Login rate write failed');
        }
    } finally {
        fclose($handle);
    }
}
