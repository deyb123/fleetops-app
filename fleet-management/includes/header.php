<?php
$currentPage = basename($_SERVER['PHP_SELF']);
$flashMessage = take_flash();
$navItems = [
    'dashboard.php' => ['Dashboard', 'speedometer2'],
    'vehicles.php' => ['Vehicles', 'truck'],
    'drivers.php' => ['Drivers', 'people'],
    'trips.php' => ['Trips', 'map'],
    'fuel.php' => ['Fuel', 'fuel-pump'],
    'maintenance.php' => ['Maintenance', 'tools'],
    'deliveries.php' => ['Deliveries', 'box-seam'],
    'expenses.php' => ['Expenses', 'wallet2'],
    'reports.php' => ['Reports', 'bar-chart'],
];
?>
<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($pageTitle ?? 'Fleet Management') ?> | FleetOps</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link href="assets/css/style.css" rel="stylesheet">
</head><body>
<div class="app-shell">
<aside class="sidebar" id="sidebar">
    <a class="brand" href="dashboard.php"><span class="brand-mark"><i class="bi bi-truck-front"></i></span><span>FleetOps</span></a>
    <div class="sidebar-label">MANAGEMENT</div>
    <nav class="nav flex-column"><?php foreach ($navItems as $file => [$label, $icon]): ?><a class="nav-link <?= $currentPage === $file ? 'active' : '' ?>" href="<?= e($file) ?>"><i class="bi bi-<?= e($icon) ?>"></i><span><?= e($label) ?></span></a><?php endforeach; ?></nav>
</aside>
<div class="main-area">
<header class="topbar"><button class="btn btn-link text-dark d-lg-none p-0" id="sidebarToggle"><i class="bi bi-list fs-3"></i></button><div class="ms-auto d-flex align-items-center gap-3"><span class="text-secondary small">Signed in as <strong class="text-dark"><?= e($_SESSION['user']['username']) ?></strong></span><a class="btn btn-sm btn-outline-dark" href="logout.php"><i class="bi bi-box-arrow-right me-1"></i> Logout</a></div></header>
<main class="content">
<?php if ($flashMessage): ?><div class="alert alert-<?= e($flashMessage['type']) ?> alert-dismissible fade show auto-dismiss" role="alert"><?= e($flashMessage['message']) ?><button type="button" class="btn-close" data-bs-dismiss="alert"></button></div><?php endif; ?>
