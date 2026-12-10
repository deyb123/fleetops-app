<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

render_crud_page($pdo, [
    'table' => 'drivers', 'title' => 'Drivers', 'order' => 'id',
    'search' => ['driver_name', 'contact_number', 'license_number'],
    'statuses' => ['Active', 'Inactive'],
    'columns' => ['driver_name' => 'Driver Name', 'contact_number' => 'Contact', 'license_number' => 'License', 'status' => 'Status'],
    'fields' => [
        'driver_name' => ['label' => 'Driver Name', 'required' => true],
        'contact_number' => ['label' => 'Contact Number', 'required' => true],
        'license_number' => ['label' => 'License Number', 'required' => true],
        'status' => ['label' => 'Status', 'required' => true, 'options' => ['Active', 'Inactive']],
    ],
]);
