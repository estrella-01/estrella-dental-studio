<?php
declare(strict_types=1);

function database(): PDO
{
    static $connection;
    if ($connection !== null) {
        return $connection;
    }

    $production = productionMode();
    $host = envValue('DB_HOST', $production ? '' : '127.0.0.1');
    $port = filter_var(envValue('DB_PORT', '3306'), FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 65535],
    ]);
    $name = envValue('DB_NAME', $production ? '' : 'estrella_dental');
    $user = envValue('DB_USER');
    $password = envValue('DB_PASSWORD');
    if (!preg_match('/^[A-Za-z0-9_.:\\[\\]-]+$/D', $host)) {
        throw new OperationalError('DB_HOST is missing or invalid');
    }
    if ($port === false) {
        throw new OperationalError('DB_PORT must be an integer between 1 and 65535');
    }
    if (!preg_match('/^[A-Za-z0-9_]+$/D', $name)) {
        throw new OperationalError('DB_NAME is missing or invalid');
    }
    if ($production && (trim($user) === '' || strtolower(trim($user)) === 'root')) {
        throw new OperationalError('DB_USER must be a dedicated, non-root database account');
    }
    if ($production && $password === '') {
        throw new OperationalError('DB_PASSWORD is missing or empty');
    }

    $ca = envValue('DB_SSL_CA');
    if ($production && !in_array(strtolower($host), ['localhost', '127.0.0.1', '::1', '[::1]'], true) && $ca === '') {
        throw new OperationalError('DB_SSL_CA must point to a CA PEM file for a remote production database');
    }
    if (!extension_loaded('pdo_mysql')) {
        throw new OperationalError('The pdo_mysql PHP extension is unavailable');
    }

    $options = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false];
    if ($ca !== '') {
        if (!is_file($ca)) {
            throw new OperationalError('DB_SSL_CA file not found; check the runtime Secret File name and mount');
        }
        if (!is_readable($ca)) {
            throw new OperationalError('DB_SSL_CA file is not readable by Apache PHP');
        }
        $pem = @file_get_contents($ca);
        if ($pem === false || @openssl_x509_read($pem) === false) {
            throw new OperationalError('DB_SSL_CA does not contain a readable PEM certificate');
        }
        $sslCa = defined('Pdo\\Mysql::ATTR_SSL_CA') ? constant('Pdo\\Mysql::ATTR_SSL_CA') : constant('PDO::MYSQL_ATTR_SSL_CA');
        $sslVerify = defined('Pdo\\Mysql::ATTR_SSL_VERIFY_SERVER_CERT')
            ? constant('Pdo\\Mysql::ATTR_SSL_VERIFY_SERVER_CERT') : constant('PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT');
        $options[$sslCa] = $ca;
        $options[$sslVerify] = true;
    }

    $pdo = @new PDO("mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4", $user, $password, $options);
    if ($ca !== '') {
        $tls = $pdo->query("SHOW SESSION STATUS LIKE 'Ssl_cipher'")->fetch(PDO::FETCH_NUM);
        if (!$tls || $tls[1] === '') {
            throw new OperationalError('MySQL did not negotiate TLS; connection rejected');
        }
    }
    $connection = $pdo;
    return $connection;
}
