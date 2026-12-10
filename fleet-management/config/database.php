<?php
declare(strict_types=1);

// InfinityFree MySQL connection settings
$host = 'sql101.infinityfree.com';
$database = 'if0_43654152_fleet_db';
$username = 'if0_43654152';
$password = 'Breadpan4';

try {
    $pdo = new PDO(
        "mysql:host={$host};dbname={$database};charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    exit('Database connection failed. Check config/database.php and confirm MySQL is running.');
}
