<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

$from = (string) ($_GET['from'] ?? date('Y-m-d', strtotime('-60 days')));
$to = (string) ($_GET['to'] ?? date('Y-m-d'));
$unit = trim((string) ($_GET['unit_number'] ?? ''));
if (!valid_date($from) || !valid_date($to) || $from > $to) {
    $from = date('Y-m-d', strtotime('-60 days'));
    $to = date('Y-m-d');
    flash('warning', 'Invalid date range was reset to the last 60 days.');
}

$unitFilter = $unit !== '' ? ' AND v.unit_number = :unit' : '';
$costSql = "SELECT v.unit_number,
    (SELECT COALESCE(SUM(f.amount),0) FROM fuel f WHERE f.unit_number=v.unit_number AND f.fuel_date BETWEEN :f1 AND :t1) AS fuel_cost,
    (SELECT COALESCE(SUM(m.cost),0) FROM maintenance m WHERE m.unit_number=v.unit_number AND m.maintenance_date BETWEEN :f2 AND :t2) AS maintenance_cost,
    (SELECT COALESCE(SUM(e.amount),0) FROM expenses e WHERE e.unit_number=v.unit_number AND e.expense_date BETWEEN :f3 AND :t3) AS other_cost
    FROM vehicles v WHERE 1=1{$unitFilter} ORDER BY v.unit_number";
$costParams = ['f1' => $from, 't1' => $to, 'f2' => $from, 't2' => $to, 'f3' => $from, 't3' => $to];
if ($unit !== '') $costParams['unit'] = $unit;
$stmt = $pdo->prepare($costSql); $stmt->execute($costParams); $costRows = $stmt->fetchAll();

$fuelSql = 'SELECT unit_number, SUM(liters) total_liters, SUM(amount) total_amount, CASE WHEN SUM(liters)>0 THEN SUM(amount)/SUM(liters) ELSE 0 END avg_price FROM fuel WHERE fuel_date BETWEEN :from AND :to';
$fuelParams = ['from' => $from, 'to' => $to];
if ($unit !== '') { $fuelSql .= ' AND unit_number = :unit'; $fuelParams['unit'] = $unit; }
$fuelSql .= ' GROUP BY unit_number ORDER BY unit_number';
$stmt = $pdo->prepare($fuelSql); $stmt->execute($fuelParams); $fuelRows = $stmt->fetchAll();

$tripSql = 'SELECT driver_name, COUNT(*) total_trips, SUM(status = :completed) completed_trips FROM trips WHERE trip_date BETWEEN :from AND :to';
$tripParams = ['completed' => 'Completed', 'from' => $from, 'to' => $to];
if ($unit !== '') { $tripSql .= ' AND unit_number = :unit'; $tripParams['unit'] = $unit; }
$tripSql .= ' GROUP BY driver_name ORDER BY total_trips DESC';
$stmt = $pdo->prepare($tripSql); $stmt->execute($tripParams); $tripRows = $stmt->fetchAll();

$deliverySql = 'SELECT status, COUNT(*) total FROM deliveries WHERE delivery_date BETWEEN :from AND :to';
$deliveryParams = ['from' => $from, 'to' => $to];
if ($unit !== '') { $deliverySql .= ' AND unit_number = :unit'; $deliveryParams['unit'] = $unit; }
$deliverySql .= ' GROUP BY status ORDER BY status';
$stmt = $pdo->prepare($deliverySql); $stmt->execute($deliveryParams); $deliveryRows = $stmt->fetchAll();

if (($_GET['export'] ?? '') === 'csv') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="fleet-report-' . date('Ymd') . '.csv"');
    $out = fopen('php://output', 'w');
    fputcsv($out, ['Fleet Report', "{$from} to {$to}", $unit ?: 'All units']);
    fputcsv($out, []);
    fputcsv($out, ['Cost per Vehicle']);
    fputcsv($out, ['Unit', 'Fuel Cost', 'Maintenance Cost', 'Other Expenses', 'Total']);
    foreach ($costRows as $row) fputcsv($out, [$row['unit_number'], $row['fuel_cost'], $row['maintenance_cost'], $row['other_cost'], $row['fuel_cost'] + $row['maintenance_cost'] + $row['other_cost']]);
    fputcsv($out, []); fputcsv($out, ['Fuel Consumption']); fputcsv($out, ['Unit', 'Liters', 'Amount', 'Average Price/Liter']);
    foreach ($fuelRows as $row) fputcsv($out, [$row['unit_number'], $row['total_liters'], $row['total_amount'], $row['avg_price']]);
    fputcsv($out, []); fputcsv($out, ['Trips per Driver']); fputcsv($out, ['Driver', 'Total Trips', 'Completed']);
    foreach ($tripRows as $row) fputcsv($out, $row);
    fputcsv($out, []); fputcsv($out, ['Delivery Status']); fputcsv($out, ['Status', 'Total']);
    foreach ($deliveryRows as $row) fputcsv($out, $row);
    fclose($out);
    exit;
}

$vehicleStmt = $pdo->prepare('SELECT unit_number FROM vehicles ORDER BY unit_number');
$vehicleStmt->execute();
$units = $vehicleStmt->fetchAll(PDO::FETCH_COLUMN);
$pageTitle = 'Reports';
require __DIR__ . '/includes/header.php';
?>
<div class="d-flex justify-content-between align-items-start mb-4"><div><h1 class="h3 mb-1">Reports</h1><p class="text-secondary mb-0">Operational and cost summaries for your selected period.</p></div><div class="d-flex gap-2 no-print"><button class="btn btn-outline-dark" onclick="window.print()"><i class="bi bi-printer me-1"></i> Print</button><a class="btn btn-primary" href="?<?= e(http_build_query(['from'=>$from,'to'=>$to,'unit_number'=>$unit,'export'=>'csv'])) ?>"><i class="bi bi-download me-1"></i> Export CSV</a></div></div>
<div class="card border-0 shadow-sm mb-4 no-print"><div class="card-body"><form class="row g-3 align-items-end"><div class="col-md-3"><label class="form-label">From</label><input class="form-control" type="date" name="from" value="<?= e($from) ?>" required></div><div class="col-md-3"><label class="form-label">To</label><input class="form-control" type="date" name="to" value="<?= e($to) ?>" required></div><div class="col-md-3"><label class="form-label">Unit Number</label><select class="form-select" name="unit_number"><option value="">All units</option><?php foreach ($units as $option): ?><option <?= $unit === $option ? 'selected' : '' ?>><?= e($option) ?></option><?php endforeach; ?></select></div><div class="col-md-3"><button class="btn btn-dark">Generate Report</button></div></form></div></div>
<div class="mb-3 d-none d-print-block"><h1>Fleet Report</h1><p><?= e($from) ?> to <?= e($to) ?> · <?= e($unit ?: 'All units') ?></p></div>
<div class="card border-0 shadow-sm mb-4"><div class="card-body"><h2 class="h5 mb-3">Cost per vehicle</h2><div class="table-responsive"><table class="table"><thead><tr><th>Unit</th><th>Fuel</th><th>Maintenance</th><th>Expenses</th><th>Total</th></tr></thead><tbody><?php foreach ($costRows as $row): $total=$row['fuel_cost']+$row['maintenance_cost']+$row['other_cost']; ?><tr><td><?= e($row['unit_number']) ?></td><td><?= e(peso($row['fuel_cost'])) ?></td><td><?= e(peso($row['maintenance_cost'])) ?></td><td><?= e(peso($row['other_cost'])) ?></td><td class="fw-bold"><?= e(peso($total)) ?></td></tr><?php endforeach; ?></tbody></table></div></div></div>
<div class="row g-4">
<div class="col-xl-6"><div class="card border-0 shadow-sm h-100"><div class="card-body"><h2 class="h5 mb-3">Fuel consumption per vehicle</h2><div class="table-responsive"><table class="table"><thead><tr><th>Unit</th><th>Liters</th><th>Amount</th><th>Avg/L</th></tr></thead><tbody><?php foreach ($fuelRows as $row): ?><tr><td><?= e($row['unit_number']) ?></td><td><?= e(number_format((float)$row['total_liters'],2)) ?></td><td><?= e(peso($row['total_amount'])) ?></td><td><?= e(peso($row['avg_price'])) ?></td></tr><?php endforeach; ?></tbody></table></div></div></div></div>
<div class="col-xl-6"><div class="card border-0 shadow-sm h-100"><div class="card-body"><h2 class="h5 mb-3">Trips per driver</h2><div class="table-responsive"><table class="table"><thead><tr><th>Driver</th><th>Total</th><th>Completed</th></tr></thead><tbody><?php foreach ($tripRows as $row): ?><tr><td><?= e($row['driver_name']) ?></td><td><?= e($row['total_trips']) ?></td><td><?= e($row['completed_trips']) ?></td></tr><?php endforeach; ?></tbody></table></div></div></div></div>
<div class="col-12"><div class="card border-0 shadow-sm"><div class="card-body"><h2 class="h5 mb-3">Delivery status summary</h2><div class="row g-3"><?php foreach ($deliveryRows as $row): ?><div class="col-sm-4"><div class="border rounded p-3"><?= status_badge($row['status']) ?><div class="fs-3 fw-bold mt-2"><?= e($row['total']) ?></div></div></div><?php endforeach; ?></div></div></div></div>
</div>
<?php require __DIR__ . '/includes/footer.php'; ?>
