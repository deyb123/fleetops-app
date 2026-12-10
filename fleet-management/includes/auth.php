<?php
declare(strict_types=1);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
}

function require_login(): void
{
    if (empty($_SESSION['user'])) {
        header('Location: login.php');
        exit;
    }
}

function is_admin(): bool
{
    return ($_SESSION['user']['role'] ?? '') === 'admin';
}

function e(mixed $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf(): void
{
    if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
        flash('danger', 'Invalid security token. Please try again.');
        header('Location: ' . basename($_SERVER['PHP_SELF']));
        exit;
    }
}

function flash(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

function take_flash(): ?array
{
    $flash = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $flash;
}

function peso(float|string $amount): string
{
    return '₱' . number_format((float) $amount, 2);
}

function valid_date(string $date): bool
{
    $parsed = DateTime::createFromFormat('Y-m-d', $date);
    return $parsed && $parsed->format('Y-m-d') === $date;
}

function status_badge(string $status): string
{
    $colors = [
        'Active' => 'success', 'Completed' => 'success', 'Delivered' => 'success',
        'Inactive' => 'secondary', 'Pending' => 'warning',
        'Under Repair' => 'danger', 'Failed' => 'danger',
        'Ongoing' => 'primary',
    ];
    return '<span class="badge text-bg-' . ($colors[$status] ?? 'secondary') . '">' . e($status) . '</span>';
}

function active_options(PDO $pdo, string $table, string $column): array
{
    $allowed = ['vehicles' => 'unit_number', 'drivers' => 'driver_name'];
    if (($allowed[$table] ?? null) !== $column) {
        return [];
    }
    $stmt = $pdo->prepare("SELECT {$column} FROM {$table} WHERE status = :status ORDER BY {$column}");
    $stmt->execute(['status' => 'Active']);
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}

/**
 * Shared CRUD controller/view for the seven modules.
 * Config values are defined in each module page, keeping SQL identifiers developer-controlled.
 */
function render_crud_page(PDO $pdo, array $config): void
{
    $table = $config['table'];
    $fields = $config['fields'];
    $pageFile = basename($_SERVER['PHP_SELF']);

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        verify_csrf();
        $action = $_POST['action'] ?? '';

        if (in_array($action, ['edit', 'delete'], true) && !is_admin()) {
            flash('danger', 'Only administrators can edit or delete records.');
            header("Location: {$pageFile}");
            exit;
        }

        if ($action === 'delete') {
            $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);
            if (!$id) {
                flash('danger', 'Invalid record selected.');
            } else {
                try {
                    if ($table === 'vehicles') {
                        $unitStmt = $pdo->prepare('SELECT unit_number FROM vehicles WHERE id = :id');
                        $unitStmt->execute(['id' => $id]);
                        $unit = $unitStmt->fetchColumn();
                        foreach (['trips', 'fuel', 'maintenance', 'deliveries', 'expenses'] as $related) {
                            $check = $pdo->prepare("SELECT COUNT(*) FROM {$related} WHERE unit_number = :unit");
                            $check->execute(['unit' => $unit]);
                            if ((int) $check->fetchColumn() > 0) {
                                throw new RuntimeException('This vehicle cannot be deleted because it is referenced by operational records.');
                            }
                        }
                    }
                    $stmt = $pdo->prepare("DELETE FROM {$table} WHERE id = :id");
                    $stmt->execute(['id' => $id]);
                    flash('success', 'Record deleted successfully.');
                } catch (RuntimeException $e) {
                    flash('warning', $e->getMessage());
                } catch (PDOException $e) {
                    flash('danger', 'The record could not be deleted because it is in use.');
                }
            }
            header("Location: {$pageFile}");
            exit;
        }

        if (in_array($action, ['add', 'edit'], true)) {
            $data = [];
            $errors = [];
            foreach ($fields as $name => $field) {
                if (($field['type'] ?? '') === 'file') {
                    continue;
                }
                $value = trim((string) ($_POST[$name] ?? ''));
                if (($field['required'] ?? false) && $value === '') {
                    $errors[] = $field['label'] . ' is required.';
                }
                if ($value !== '' && ($field['type'] ?? '') === 'date' && !valid_date($value)) {
                    $errors[] = $field['label'] . ' must be a valid date.';
                }
                if ($value !== '' && ($field['type'] ?? '') === 'number' && (!is_numeric($value) || (float) $value < 0)) {
                    $errors[] = $field['label'] . ' must be a non-negative number.';
                }
                if ($value !== '' && isset($field['options'])) {
                    $allowedOptions = is_callable($field['options']) ? $field['options']() : $field['options'];
                    if (!in_array($value, $allowedOptions, true)) {
                        $errors[] = $field['label'] . ' contains an invalid selection.';
                    }
                }
                $data[$name] = $value;
            }

            if ($table === 'maintenance' && isset($_FILES['attachment']) && $_FILES['attachment']['error'] !== UPLOAD_ERR_NO_FILE) {
                $file = $_FILES['attachment'];
                if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > 2 * 1024 * 1024) {
                    $errors[] = 'Attachment must be a JPG, PNG, or PDF no larger than 2MB.';
                } else {
                    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
                    $allowed = ['jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'pdf' => 'application/pdf'];
                    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
                    if (!isset($allowed[$extension]) || $allowed[$extension] !== $mime) {
                        $errors[] = 'Attachment type is not allowed.';
                    } else {
                        $filename = bin2hex(random_bytes(16)) . '.' . $extension;
                        $target = __DIR__ . '/../uploads/maintenance/' . $filename;
                        if (!move_uploaded_file($file['tmp_name'], $target)) {
                            $errors[] = 'Attachment could not be saved.';
                        } else {
                            $data['attachment'] = $filename;
                        }
                    }
                }
            }

            if ($errors) {
                flash('danger', implode(' ', $errors));
            } else {
                try {
                    if ($action === 'add') {
                        $columns = array_keys($data);
                        $sql = "INSERT INTO {$table} (" . implode(', ', $columns) . ') VALUES (:' . implode(', :', $columns) . ')';
                        $pdo->prepare($sql)->execute($data);
                        flash('success', 'Record added successfully.');
                    } else {
                        $id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);
                        if (!$id) {
                            throw new RuntimeException('Invalid record selected.');
                        }
                        $sets = array_map(fn($column) => "{$column} = :{$column}", array_keys($data));
                        $data['id'] = $id;
                        $pdo->prepare("UPDATE {$table} SET " . implode(', ', $sets) . ' WHERE id = :id')->execute($data);
                        flash('success', 'Record updated successfully.');
                    }
                } catch (PDOException|RuntimeException $e) {
                    flash('danger', $e instanceof RuntimeException ? $e->getMessage() : 'Could not save the record. Check for duplicate or invalid values.');
                }
            }
            header("Location: {$pageFile}");
            exit;
        }
    }

    $search = trim((string) ($_GET['search'] ?? ''));
    $status = trim((string) ($_GET['status'] ?? ''));
    $page = max(1, (int) ($_GET['page'] ?? 1));
    $where = [];
    $params = [];
    if ($search !== '') {
        $parts = [];
        foreach ($config['search'] as $i => $column) {
            $key = "search{$i}";
            $parts[] = "{$column} LIKE :{$key}";
            $params[$key] = "%{$search}%";
        }
        $where[] = '(' . implode(' OR ', $parts) . ')';
    }
    if ($status !== '' && isset($config['statuses'])) {
        $where[] = 'status = :status';
        $params['status'] = $status;
    }
    $whereSql = $where ? ' WHERE ' . implode(' AND ', $where) : '';
    $countStmt = $pdo->prepare("SELECT COUNT(*) FROM {$table}{$whereSql}");
    $countStmt->execute($params);
    $total = (int) $countStmt->fetchColumn();
    $pages = max(1, (int) ceil($total / 10));
    $page = min($page, $pages);
    $offset = ($page - 1) * 10;
    $stmt = $pdo->prepare("SELECT * FROM {$table}{$whereSql} ORDER BY {$config['order']} DESC LIMIT 10 OFFSET {$offset}");
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $editRow = null;
    if (is_admin() && isset($_GET['edit'])) {
        $editStmt = $pdo->prepare("SELECT * FROM {$table} WHERE id = :id");
        $editStmt->execute(['id' => (int) $_GET['edit']]);
        $editRow = $editStmt->fetch() ?: null;
    }

    $pageTitle = $config['title'];
    require __DIR__ . '/header.php';
    ?>
    <div class="d-flex justify-content-between align-items-center mb-4">
        <div><h1 class="h3 mb-1"><?= e($config['title']) ?></h1><p class="text-secondary mb-0">Manage fleet <?= e(strtolower($config['title'])) ?> records.</p></div>
        <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#recordModal"><i class="bi bi-plus-lg me-1"></i> Add Record</button>
    </div>
    <div class="card border-0 shadow-sm">
        <div class="card-body">
            <form class="row g-2 mb-3" method="get">
                <div class="col-md-6"><input class="form-control" name="search" value="<?= e($search) ?>" placeholder="Search records..."></div>
                <?php if (isset($config['statuses'])): ?>
                <div class="col-md-3"><select class="form-select" name="status"><option value="">All statuses</option><?php foreach ($config['statuses'] as $option): ?><option <?= $status === $option ? 'selected' : '' ?>><?= e($option) ?></option><?php endforeach; ?></select></div>
                <?php endif; ?>
                <div class="col-md-3 d-flex gap-2"><button class="btn btn-dark">Filter</button><a class="btn btn-outline-secondary" href="<?= e($pageFile) ?>">Reset</a></div>
            </form>
            <div class="table-responsive">
                <table class="table table-hover align-middle">
                    <thead><tr><?php foreach ($config['columns'] as $column => $label): ?><th><?= e($label) ?></th><?php endforeach; ?><th class="text-end">Actions</th></tr></thead>
                    <tbody>
                    <?php if (!$rows): ?><tr><td colspan="<?= count($config['columns']) + 1 ?>" class="text-center text-secondary py-4">No records found.</td></tr><?php endif; ?>
                    <?php foreach ($rows as $row): ?><tr>
                        <?php foreach ($config['columns'] as $column => $label): ?><td>
                            <?php if ($column === 'status'): ?><?= status_badge($row[$column]) ?>
                            <?php elseif (in_array($column, $config['money'] ?? [], true)): ?><?= e(peso($row[$column])) ?>
                            <?php elseif ($column === 'attachment'): ?><?= $row[$column] ? '<a target="_blank" href="uploads/maintenance/' . e($row[$column]) . '">View file</a>' : '—' ?>
                            <?php else: ?><?= e($row[$column]) ?><?php endif; ?>
                        </td><?php endforeach; ?>
                        <td class="text-end text-nowrap">
                            <?php if (is_admin()): ?><a class="btn btn-sm btn-outline-primary" href="?edit=<?= (int) $row['id'] ?>">Edit</a>
                            <form class="d-inline delete-form" method="post"><input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>"><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int) $row['id'] ?>"><button class="btn btn-sm btn-outline-danger">Delete</button></form><?php else: ?><span class="text-secondary small">View only</span><?php endif; ?>
                        </td>
                    </tr><?php endforeach; ?>
                    </tbody>
                </table>
            </div>
            <nav><ul class="pagination pagination-sm mb-0"><?php for ($i = 1; $i <= $pages; $i++): ?><li class="page-item <?= $i === $page ? 'active' : '' ?>"><a class="page-link" href="?<?= e(http_build_query(['search' => $search, 'status' => $status, 'page' => $i])) ?>"><?= $i ?></a></li><?php endfor; ?></ul></nav>
        </div>
    </div>
    <div class="modal fade" id="recordModal" tabindex="-1"><div class="modal-dialog modal-lg"><div class="modal-content">
        <form method="post" enctype="<?= $table === 'maintenance' ? 'multipart/form-data' : 'application/x-www-form-urlencoded' ?>">
            <div class="modal-header"><h2 class="modal-title fs-5"><?= $editRow ? 'Edit' : 'Add' ?> <?= e(rtrim($config['title'], 's')) ?></h2><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body"><div class="row g-3">
            <input type="hidden" name="csrf_token" value="<?= e(csrf_token()) ?>"><input type="hidden" name="action" value="<?= $editRow ? 'edit' : 'add' ?>"><input type="hidden" name="id" value="<?= (int) ($editRow['id'] ?? 0) ?>">
            <?php foreach ($fields as $name => $field): $value = $editRow[$name] ?? ''; ?>
                <div class="<?= ($field['wide'] ?? false) ? 'col-12' : 'col-md-6' ?>"><label class="form-label"><?= e($field['label']) ?></label>
                <?php if (isset($field['options'])): $options = is_callable($field['options']) ? $field['options']() : $field['options']; ?>
                    <select class="form-select" name="<?= e($name) ?>" <?= ($field['required'] ?? false) ? 'required' : '' ?>><option value="">Select...</option><?php foreach ($options as $option): ?><option <?= $value === $option ? 'selected' : '' ?>><?= e($option) ?></option><?php endforeach; ?></select>
                <?php elseif (($field['type'] ?? '') === 'textarea'): ?><textarea class="form-control" name="<?= e($name) ?>" rows="3" <?= ($field['required'] ?? false) ? 'required' : '' ?>><?= e($value) ?></textarea>
                <?php elseif (($field['type'] ?? '') === 'file'): ?><input class="form-control" type="file" name="<?= e($name) ?>" accept=".jpg,.jpeg,.png,.pdf"><div class="form-text">JPG, PNG, or PDF; maximum 2MB.</div>
                <?php else: ?><input class="form-control" type="<?= e($field['type'] ?? 'text') ?>" name="<?= e($name) ?>" value="<?= e($value) ?>" <?= ($field['type'] ?? '') === 'number' ? 'step="0.01" min="0"' : '' ?> <?= ($field['required'] ?? false) ? 'required' : '' ?>><?php endif; ?>
                </div>
            <?php endforeach; ?>
            </div></div><div class="modal-footer"><button type="button" class="btn btn-light" data-bs-dismiss="modal">Cancel</button><button class="btn btn-primary">Save Record</button></div>
        </form>
    </div></div></div>
    <?php if ($editRow): ?><script>document.addEventListener('DOMContentLoaded',()=>bootstrap.Modal.getOrCreateInstance(document.getElementById('recordModal')).show());</script><?php endif; ?>
    <?php require __DIR__ . '/footer.php';
}
