<?php
declare(strict_types=1);

final class OperationalError extends RuntimeException {}

function logApiFailure(Throwable $error): void
{
    $detail = get_class($error) . ' at ' . basename($error->getFile()) . ':' . $error->getLine();
    if ($error instanceof OperationalError) {
        $detail = $error->getMessage();
    } elseif ($error instanceof PDOException) {
        $state = $error->errorInfo[0] ?? $error->getCode();
        $state = preg_match('/^[A-Z0-9]{5}$/D', (string) $state) ? $state : 'unknown';
        $driverCode = (int) ($error->errorInfo[1] ?? $error->getCode());
        $tlsError = $driverCode === 2026
            || (in_array($driverCode, [0, 2002, 2003], true)
                && preg_match('/\b(?:SSL|TLS|certificate|hostname)\b/i', $error->getMessage()));
        $reason = match (true) {
            $tlsError => 'TLS handshake failed; check DB_SSL_CA, certificate validity and DB_HOST hostname',
            in_array($driverCode, [1044, 1045], true) => 'access denied; check DB_USER, DB_PASSWORD and grants',
            $driverCode === 1049 => 'unknown schema; check DB_NAME',
            in_array($driverCode, [2002, 2003, 2005], true) => 'connection failed; check DB_HOST, DB_PORT and reachability',
            in_array($driverCode, [2054, 2059, 2061], true) => 'authentication plugin negotiation failed; check mysqlnd support and server configuration',
            default => 'database operation failed',
        };
        $detail = "PDO MySQL: $reason (SQLSTATE=$state driver=$driverCode)";
    }
    error_log('Estrella API: ' . $detail);
}

final class ApiError extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

function respond(mixed $data, int $status = 200): void
{
    sendJson(['data' => $data], $status);
}

function sendJson(array $payload, int $status): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
}

function jsonBody(): array
{
    $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($contentType !== 'application/json') {
        throw new ApiError(415, 'Usa el tipo de contenido application/json.');
    }
    $stream = file_get_contents('php://input', length: 1048577);
    if ($stream === false || strlen($stream) > 1048576) {
        throw new ApiError(400, 'El cuerpo supera el tamaño permitido.');
    }
    try {
        $body = json_decode($stream, false, 32, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        throw new ApiError(400, 'El cuerpo debe ser JSON válido.');
    }
    if (!$body instanceof stdClass) {
        throw new ApiError(400, 'El cuerpo debe ser un objeto JSON.');
    }
    return (array) $body;
}

function applyCors(string $method): bool
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    header('Vary: Origin');
    $origins = allowedOrigins();
    if ($origin !== '') {
        if (!in_array($origin, $origins, true)) {
            throw new ApiError(403, 'Origen no permitido.');
        }
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Expose-Headers: Retry-After');
    }
    if ($method !== 'OPTIONS') {
        return false;
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Authorization, Content-Type');
    http_response_code(204);
    return true;
}
