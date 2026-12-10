<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

render_crud_page($pdo, [
    'table' => 'trips', 'title' => 'Trips', 'order' => 'trip_date',
    'search' => ['unit_number', 'driver_name', 'destination', 'cargo'],
    'statuses' => ['Pending', 'Ongoing', 'Completed'],
    'columns' => ['trip_date' => 'Date', 'unit_number' => 'Unit', 'driver_name' => 'Driver', 'destination' => 'Destination', 'cargo' => 'Cargo', 'status' => 'Status'],
    'fields' => [
        'trip_date' => ['label' => 'Trip Date', 'type' => 'date', 'required' => true],
        'unit_number' => ['label' => 'Unit Number', 'required' => true, 'options' => fn() => active_options($pdo, 'vehicles', 'unit_number')],
        'driver_name' => ['label' => 'Driver Name', 'required' => true, 'options' => fn() => active_options($pdo, 'drivers', 'driver_name')],
        'destination' => ['label' => 'Destination', 'required' => true],
        'cargo' => ['label' => 'Cargo', 'required' => true],
        'status' => ['label' => 'Status', 'required' => true, 'options' => ['Pending', 'Ongoing', 'Completed']],
    ],
]);
