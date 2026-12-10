<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

render_crud_page($pdo, [
    'table' => 'vehicles', 'title' => 'Vehicles', 'order' => 'id',
    'search' => ['plate_number', 'unit_number', 'vehicle_type'],
    'statuses' => ['Active', 'Inactive', 'Under Repair'],
    'columns' => ['plate_number' => 'Plate Number', 'unit_number' => 'Unit Number', 'vehicle_type' => 'Type', 'status' => 'Status'],
    'fields' => [
        'plate_number' => ['label' => 'Plate Number', 'required' => true],
        'unit_number' => ['label' => 'Unit Number', 'required' => true],
        'vehicle_type' => ['label' => 'Vehicle Type', 'required' => true],
        'status' => ['label' => 'Status', 'required' => true, 'options' => ['Active', 'Inactive', 'Under Repair']],
    ],
]);
