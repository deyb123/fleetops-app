# FleetOps Fleet Management Prototype

A simple fleet management system built with plain PHP 8, MySQL (PDO), Bootstrap 5, and Chart.js. No PHP framework or build step is required.

## XAMPP setup

1. Copy the complete `fleet-management` folder into `C:\xampp\htdocs\` (Windows) or your XAMPP `htdocs` directory.
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Open phpMyAdmin at `http://localhost/phpmyadmin`.
4. Select the **Import** tab and import `database/schema.sql`.
5. Import `database/seed.sql` after the schema import finishes.
6. Visit `http://localhost/fleet-management/`.

For Laragon, copy the folder to `C:\laragon\www\`, start Apache and MySQL, import the same SQL files, and open `http://localhost/fleet-management/`.

## Database configuration

Edit `config/database.php` if your local MySQL credentials differ:

```php
$host = '127.0.0.1';
$database = 'fleet_db';
$username = 'root';
$password = '';
```

The PDO connection uses UTF-8 (`utf8mb4`), native prepared statements, associative fetches, and exceptions.

## Default accounts

- Administrator: `admin` / `admin123`
- Staff demo: `staff` / `admin123`

Administrators can add, edit, and delete. Staff users can add and view records but cannot edit or delete.

## Uploads

Maintenance attachments are stored in `uploads/maintenance/`. Ensure Apache/PHP can write to this directory. Only JPG, PNG, and PDF files up to 2MB are accepted.

## Before production

- Replace text-based `unit_number` and `driver_name` links with foreign keys using vehicle and driver IDs.
- Add comprehensive audit logging for authentication and data changes.
- Add a secure password change/reset page and password policy.
- Schedule encrypted database and uploaded-file backups and test restoration.
- Add HTTPS, stricter session cookie settings, rate limiting, and centralized error logging.
- Move secrets outside the web root into environment variables.

## Requirements

- PHP 8.0+ with PDO MySQL and Fileinfo extensions
- MySQL 5.7+ or MySQL 8+
- Internet access for Bootstrap, Bootstrap Icons, and Chart.js CDN assets
