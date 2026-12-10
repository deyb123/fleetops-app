<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_login();
require_once __DIR__ . '/config/database.php';

function scalar(PDO $pdo, string $sql, array $params = []): float
{
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return (float) $stmt->fetchColumn();
}

$monthStart = date('Y-m-01');
$stats = [
    ['Total Vehicles', scalar($pdo, 'SELECT COUNT(*) FROM vehicles'), 'truck'],
    ['Active Vehicles', scalar($pdo, 'SELECT COUNT(*) FROM vehicles WHERE status = :status', ['status' => 'Active']), 'check-circle'],
    ['Under Repair', scalar($pdo, 'SELECT COUNT(*) FROM vehicles WHERE status = :status', ['status' => 'Under Repair']), 'tools'],
    ['Active Drivers', scalar($pdo, 'SELECT COUNT(*) FROM drivers WHERE status = :status', ['status' => 'Active']), 'people'],
    ['Trips This Month', scalar($pdo, 'SELECT COUNT(*) FROM trips WHERE trip_date >= :start', ['start' => $monthStart]), 'map'],
    ['Deliveries This Month', scalar($pdo, 'SELECT COUNT(*) FROM deliveries WHERE delivery_date >= :start', ['start' => $monthStart]), 'box-seam'],
    ['Fuel This Month', scalar($pdo, 'SELECT COALESCE(SUM(amount),0) FROM fuel WHERE fuel_date >= :start', ['start' => $monthStart]), 'fuel-pump', true],
    ['Maintenance This Month', scalar($pdo, 'SELECT COALESCE(SUM(cost),0) FROM maintenance WHERE maintenance_date >= :start', ['start' => $monthStart]), 'wrench', true],
    ['Expenses This Month', scalar($pdo, 'SELECT COALESCE(SUM(amount),0) FROM expenses WHERE expense_date >= :start', ['start' => $monthStart]), 'wallet2', true],
];

$chartLabels = $chartValues = [];
for ($i = 5; $i >= 0; $i--) {
    $start = date('Y-m-01', strtotime("-{$i} months"));
    $end = date('Y-m-01', strtotime($start . ' +1 month'));
    $chartLabels[] = date('M Y', strtotime($start));
    $chartValues[] =
        scalar($pdo, 'SELECT COALESCE(SUM(amount),0) FROM fuel WHERE fuel_date >= :start AND fuel_date < :end', compact('start', 'end')) +
        scalar($pdo, 'SELECT COALESCE(SUM(cost),0) FROM maintenance WHERE maintenance_date >= :start AND maintenance_date < :end', compact('start', 'end')) +
        scalar($pdo, 'SELECT COALESCE(SUM(amount),0) FROM expenses WHERE expense_date >= :start AND expense_date < :end', compact('start', 'end'));
}
$latestTrips = $pdo->prepare('SELECT * FROM trips ORDER BY trip_date DESC, id DESC LIMIT 5');
$latestTrips->execute();
$latestMaintenance = $pdo->prepare('SELECT * FROM maintenance ORDER BY maintenance_date DESC, id DESC LIMIT 5');
$latestMaintenance->execute();
$pageTitle = 'Dashboard';
require __DIR__ . '/includes/header.php';
?>
<div class="mb-4"><h1 class="h3 mb-1">Fleet overview</h1><p class="text-secondary mb-0">A quick look at current operations and monthly costs.</p></div>
<div class="row g-3 mb-4"><?php foreach ($stats as $stat): [$label, $value, $icon] = $stat; $money = $stat[3] ?? false; ?><div class="col-sm-6 col-xl-4"><div class="card stat-card border-0 shadow-sm h-100"><div class="card-body d-flex align-items-center gap-3"><div class="stat-icon"><i class="bi bi-<?= e($icon) ?>"></i></div><div><div class="text-secondary small"><?= e($label) ?></div><div class="fs-4 fw-bold"><?= $money ? e(peso($value)) : number_format($value) ?></div></div></div></div></div><?php endforeach; ?></div>
<div class="card border-0 shadow-sm mb-4"><div class="card-body"><div class="d-flex justify-content-between mb-3"><div><h2 class="h5 mb-1">Operating cost trend</h2><p class="text-secondary small mb-0">Fuel, maintenance, and other expenses</p></div></div><div style="height:310px"><canvas id="costChart"></canvas></div></div></div>
<div class="row g-4">
<div class="col-xl-6"><div class="card border-0 shadow-sm h-100"><div class="card-body"><h2 class="h5 mb-3">Latest trips</h2><div class="table-responsive"><table class="table align-middle"><thead><tr><th>Date</th><th>Unit</th><th>Destination</th><th>Status</th></tr></thead><tbody><?php foreach ($latestTrips as $row): ?><tr><td><?= e($row['trip_date']) ?></td><td><?= e($row['unit_number']) ?></td><td><?= e($row['destination']) ?></td><td><?= status_badge($row['status']) ?></td></tr><?php endforeach; ?></tbody></table></div></div></div></div>
<div class="col-xl-6"><div class="card border-0 shadow-sm h-100"><div class="card-body"><h2 class="h5 mb-3">Latest maintenance</h2><div class="table-responsive"><table class="table align-middle"><thead><tr><th>Date</th><th>Unit</th><th>Description</th><th>Cost</th></tr></thead><tbody><?php foreach ($latestMaintenance as $row): ?><tr><td><?= e($row['maintenance_date']) ?></td><td><?= e($row['unit_number']) ?></td><td><?= e($row['description']) ?></td><td><?= e(peso($row['cost'])) ?></td></tr><?php endforeach; ?></tbody></table></div></div></div></div>
</div>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
<script>
new Chart(document.getElementById('costChart'),{type:'bar',data:{labels:<?= json_encode($chartLabels) ?>,datasets:[{label:'Total cost',data:<?= json_encode($chartValues) ?>,backgroundColor:'#2667ff',borderRadius:6}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{callback:v=>'₱'+Number(v).toLocaleString()}}}}});
</script>
<?php require __DIR__ . '/includes/footer.php'; ?>
