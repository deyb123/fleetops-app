CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'staff'
) ENGINE=InnoDB;

CREATE TABLE vehicles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    plate_number VARCHAR(30) NOT NULL,
    unit_number VARCHAR(30) NOT NULL UNIQUE,
    vehicle_type VARCHAR(80) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Active',
    INDEX idx_vehicles_unit_number (unit_number)
) ENGINE=InnoDB;

CREATE TABLE drivers (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    driver_name VARCHAR(120) NOT NULL,
    contact_number VARCHAR(30) NOT NULL,
    license_number VARCHAR(60) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Active'
) ENGINE=InnoDB;

CREATE TABLE trips (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    trip_date DATE NOT NULL,
    unit_number VARCHAR(30) NOT NULL,
    driver_name VARCHAR(120) NOT NULL,
    destination VARCHAR(180) NOT NULL,
    cargo VARCHAR(180) NOT NULL,
    status VARCHAR(30) NOT NULL,
    INDEX idx_trips_unit_number (unit_number)
) ENGINE=InnoDB;

CREATE TABLE fuel (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    fuel_date DATE NOT NULL,
    unit_number VARCHAR(30) NOT NULL,
    liters DECIMAL(10,2) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    INDEX idx_fuel_unit_number (unit_number)
) ENGINE=InnoDB;

CREATE TABLE maintenance (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    maintenance_date DATE NOT NULL,
    unit_number VARCHAR(30) NOT NULL,
    description TEXT NOT NULL,
    cost DECIMAL(12,2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    attachment VARCHAR(255) NULL,
    INDEX idx_maintenance_unit_number (unit_number)
) ENGINE=InnoDB;

CREATE TABLE deliveries (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    delivery_date DATE NOT NULL,
    unit_number VARCHAR(30) NOT NULL,
    customer VARCHAR(180) NOT NULL,
    receipt_number VARCHAR(80) NOT NULL,
    status VARCHAR(30) NOT NULL,
    INDEX idx_deliveries_unit_number (unit_number)
) ENGINE=InnoDB;

CREATE TABLE expenses (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    expense_date DATE NOT NULL,
    unit_number VARCHAR(30) NOT NULL,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    INDEX idx_expenses_unit_number (unit_number)
) ENGINE=InnoDB;
