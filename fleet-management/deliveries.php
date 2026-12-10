<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

render_crud_page($pdo, [
    'table' => 'deliveries', 'title' => 'Deliveries', 'order' => 'delivery_date',
    'search' => ['unit_number', 'customer', 'receipt_number'],
    'statuses' => ['Delivered', 'Pending', 'Failed'],
    'columns' => ['delivery_date' => 'Date', 'unit_number' => 'Unit', 'customer' => 'Customer', 'receipt_number' => 'Receipt', 'status' => 'Status'],
    'fields' => [
        'delivery_date' => ['label' => 'Delivery Date', 'type' => 'date', 'required' => true],
        'unit_number' => ['label' => 'Unit Number', 'required' => true, 'options' => fn() => active_options($pdo, 'vehicles', 'unit_number')],
        'customer' => ['label' => 'Customer', 'required' => true],
        'receipt_number' => ['label' => 'Receipt Number', 'required' => true],
        'status' => ['label' => 'Status', 'required' => true, 'options' => ['Delivered', 'Pending', 'Failed']],
    ],
]);
