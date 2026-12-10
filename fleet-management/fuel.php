<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

render_crud_page($pdo, [
    'table' => 'fuel', 'title' => 'Fuel', 'order' => 'fuel_date',
    'search' => ['unit_number', 'fuel_date'],
    'columns' => ['fuel_date' => 'Date', 'unit_number' => 'Unit', 'liters' => 'Liters', 'amount' => 'Amount'],
    'money' => ['amount'],
    'fields' => [
        'fuel_date' => ['label' => 'Fuel Date', 'type' => 'date', 'required' => true],
        'unit_number' => ['label' => 'Unit Number', 'required' => true, 'options' => fn() => active_options($pdo, 'vehicles', 'unit_number')],
        'liters' => ['label' => 'Liters', 'type' => 'number', 'required' => true],
        'amount' => ['label' => 'Amount (₱)', 'type' => 'number', 'required' => true],
    ],
]);
