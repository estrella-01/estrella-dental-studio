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

    if (!productionMode()) {
        loadEnvironment($root . '/.env');
    }
    $method = $_SERVER['REQUEST_METHOD'];
    $requestPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    $path = rtrim(is_string($requestPath) ? $requestPath : '', '/');
    // The platform's database probe has no browser origin or authentication.
    $healthProbe = $method === 'GET' && $path === '/api/health' && empty($_SERVER['HTTP_ORIGIN']);
    if (!$healthProbe) {
        validateProductionWebSettings();
    }
    if (!applyCors($method)) {
        dispatch($method, $path);
    }
} catch (ApiError $error) {
    if ($error->status === 401) {
        header('WWW-Authenticate: Bearer');
    }
    sendJson(['error' => ['message' => $error->getMessage()]], $error->status);
} catch (PDOException $error) {
    [$status, $message] = match ((int) ($error->errorInfo[1] ?? $error->getCode())) {
        1062 => [409, 'El registro duplica un valor único, como el CI.'],
        1451 => [409, 'El registro tiene historial asociado y no puede eliminarse.'],
        1452 => [409, 'El paciente o el tratamiento indicado no existe.'],
        default => [500, 'No se pudo completar la operación.'],
    };
    if ($status === 500) {
        logApiFailure($error);
    }
    sendJson(['error' => ['message' => $message]], $status);
} catch (Throwable $error) {
    logApiFailure($error);
    sendJson(['error' => ['message' => 'No se pudo completar la operación.']], 500);
}
