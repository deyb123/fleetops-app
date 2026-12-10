<?php
require_once __DIR__ . '/includes/auth.php';
header('Location: ' . (!empty($_SESSION['user']) ? 'dashboard.php' : 'login.php'));
exit;
