<?php
declare(strict_types=1);

function database(): PDO
{
    static $connection;
    if ($connection !== null) {
        return $connection;
    }

    $host = envValue('DB_HOST', '127.0.0.1');
    $port = filter_var(envValue('DB_PORT', '3306'), FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 65535],
    ]);
    $name = envValue('DB_NAME', 'estrella_dental');
    $ca = envValue('DB_SSL_CA');
    if ($port === false || !preg_match('/^[A-Za-z0-9_.:\\[\\]-]+$/D', $host)
        || !preg_match('/^[A-Za-z0-9_]+$/D', $name)) {
        throw new RuntimeException('Invalid database connection settings');
    }
    if (productionMode() && !in_array(strtolower($host), ['localhost', '127.0.0.1', '::1', '[::1]'], true) && $ca === '') {
        throw new RuntimeException('Remote production database requires a TLS CA');
    }

    $options = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false];
    if ($ca !== '') {
        if (!is_file($ca) || !is_readable($ca)) {
            throw new RuntimeException('Database TLS CA is not readable');
        }
        $sslCa = defined('Pdo\\Mysql::ATTR_SSL_CA') ? constant('Pdo\\Mysql::ATTR_SSL_CA') : constant('PDO::MYSQL_ATTR_SSL_CA');
        $sslVerify = defined('Pdo\\Mysql::ATTR_SSL_VERIFY_SERVER_CERT')
            ? constant('Pdo\\Mysql::ATTR_SSL_VERIFY_SERVER_CERT') : constant('PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT');
        $options[$sslCa] = $ca;
        $options[$sslVerify] = true;
    }

    $connection = new PDO(
        "mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4",
        envValue('DB_USER'),
        envValue('DB_PASSWORD'),
        $options,
    );
    return $connection;
}
