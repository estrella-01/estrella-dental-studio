<?php
declare(strict_types=1);

ini_set('display_errors', '0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; base-uri 'none'");

$root = dirname(__DIR__);
require $root . '/utils/http.php';

try {
    require $root . '/vendor/autoload.php';
    require $root . '/config/environment.php';
    require $root . '/config/database.php';
    require $root . '/utils/validation.php';
    require $root . '/models/Users.php';
    require $root . '/models/Resource.php';
    require $root . '/models/Dashboard.php';
    require $root . '/middleware/auth.php';
    require $root . '/middleware/loginRate.php';
    require $root . '/controllers/auth.php';
    require $root . '/controllers/resources.php';
    require $root . '/routes/resources.php';
    require $root . '/routes/api.php';

    loadEnvironment($root . '/.env');
    validateProductionSettings();
    $method = $_SERVER['REQUEST_METHOD'];
    if (!applyCors($method)) {
        $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        dispatch($method, rtrim(is_string($path) ? $path : '', '/'));
    }
} catch (ApiError $error) {
    if ($error->status === 401) {
        header('WWW-Authenticate: Bearer');
    }
    sendJson(['error' => ['message' => $error->getMessage()]], $error->status);
} catch (PDOException $error) {
    [$status, $message] = match ($error->errorInfo[1] ?? null) {
        1062 => [409, 'El registro duplica un valor único, como el CI.'],
        1451 => [409, 'El registro tiene historial asociado y no puede eliminarse.'],
        1452 => [409, 'El paciente o el tratamiento indicado no existe.'],
        default => [500, 'No se pudo completar la operación.'],
    };
    sendJson(['error' => ['message' => $message]], $status);
} catch (Throwable $error) {
    error_log('Estrella API: ' . get_class($error));
    sendJson(['error' => ['message' => 'No se pudo completar la operación.']], 500);
}
