<?php
declare(strict_types=1);

function dispatch(string $method, string $path): void
{
    $methodByPath = [
        '/api/health' => 'GET',
        '/api/auth/login' => 'POST',
        '/api/auth/me' => 'GET',
        '/api/dashboard' => 'GET',
    ];
    if (isset($methodByPath[$path])) {
        if ($method !== $methodByPath[$path]) {
            header('Allow: ' . $methodByPath[$path]);
            throw new ApiError(405, 'Método no permitido.');
        }
        switch ($path) {
            case '/api/health':
                database()->query('SELECT 1');
                respond(['status' => 'ok', 'database' => 'ok']);
                return;
            case '/api/auth/login':
                login();
                return;
            case '/api/auth/me':
                respond(authenticate());
                return;
            case '/api/dashboard':
                authenticate();
                respond(dashboard());
                return;
        }
    }

    if (preg_match('#^/api/([^/]+)(?:/([^/]+))?$#D', $path, $parts) && isset(RESOURCES[$parts[1]])) {
        handleResource($parts[1], $method, $parts[2] ?? null);
        return;
    }
    throw new ApiError(404, 'Ruta no encontrada.');
}
