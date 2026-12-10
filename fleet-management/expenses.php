<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

render_crud_page($pdo, [
    'table' => 'expenses', 'title' => 'Expenses', 'order' => 'expense_date',
    'search' => ['unit_number', 'description'],
    'columns' => ['expense_date' => 'Date', 'unit_number' => 'Unit', 'description' => 'Description', 'amount' => 'Amount'],
    'money' => ['amount'],
    'fields' => [
        'expense_date' => ['label' => 'Expense Date', 'type' => 'date', 'required' => true],
        'unit_number' => ['label' => 'Unit Number', 'required' => true, 'options' => fn() => active_options($pdo, 'vehicles', 'unit_number')],
        'description' => ['label' => 'Description', 'type' => 'textarea', 'required' => true, 'wide' => true],
        'amount' => ['label' => 'Amount (₱)', 'type' => 'number', 'required' => true],
    ],
]);
