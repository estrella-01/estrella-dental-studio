<?php
declare(strict_types=1);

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
