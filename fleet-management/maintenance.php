<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

render_crud_page($pdo, [
    'table' => 'maintenance', 'title' => 'Maintenance', 'order' => 'maintenance_date',
    'search' => ['unit_number', 'description'],
    'statuses' => ['Pending', 'Ongoing', 'Completed'],
    'columns' => ['maintenance_date' => 'Date', 'unit_number' => 'Unit', 'description' => 'Description', 'cost' => 'Cost', 'status' => 'Status', 'attachment' => 'Attachment'],
    'money' => ['cost'],
    'fields' => [
        'maintenance_date' => ['label' => 'Maintenance Date', 'type' => 'date', 'required' => true],
        'unit_number' => ['label' => 'Unit Number', 'required' => true, 'options' => fn() => active_options($pdo, 'vehicles', 'unit_number')],
        'description' => ['label' => 'Description', 'type' => 'textarea', 'required' => true, 'wide' => true],
        'cost' => ['label' => 'Cost (₱)', 'type' => 'number', 'required' => true],
        'status' => ['label' => 'Status', 'required' => true, 'options' => ['Pending', 'Ongoing', 'Completed']],
        'attachment' => ['label' => 'Attachment', 'type' => 'file'],
    ],
]);
