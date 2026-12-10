-- password_hash('admin123', PASSWORD_DEFAULT) using bcrypt.
INSERT INTO users (username, password, role) VALUES
('admin', '$2y$10$abcdefghijklmnopqrstuuEZ4tpXm4W5SeJkDbuNdfJ.CF0.Wc2V2', 'admin'),
('staff', '$2y$10$abcdefghijklmnopqrstuuEZ4tpXm4W5SeJkDbuNdfJ.CF0.Wc2V2', 'staff');

INSERT INTO vehicles (plate_number, unit_number, vehicle_type, status) VALUES
('NAA-1842','TRK-001','10-Wheeler Truck','Active'),
('NAB-2931','TRK-002','6-Wheeler Truck','Active'),
('NAC-4408','VAN-001','Panel Van','Active'),
('NAD-5517','VAN-002','Refrigerated Van','Active'),
('NAE-6204','TRK-003','Prime Mover','Under Repair'),
('NAF-7390','PUP-001','Pickup Truck','Inactive');

INSERT INTO drivers (driver_name, contact_number, license_number, status) VALUES
('Miguel Santos','09171234567','N01-23-456789','Active'),
('Jose Ramirez','09182345678','N02-18-234567','Active'),
('Carlo Mendoza','09193456789','N03-20-345678','Active'),
('Ramon Villanueva','09204567890','N04-19-456789','Active'),
('Daniel Cruz','09215678901','N05-17-567890','Inactive');

INSERT INTO trips (trip_date,unit_number,driver_name,destination,cargo,status) VALUES
(CURDATE()-INTERVAL 3 DAY,'TRK-001','Miguel Santos','Batangas City','Construction materials','Completed'),
(CURDATE()-INTERVAL 7 DAY,'TRK-002','Jose Ramirez','San Fernando, Pampanga','Packaged goods','Completed'),
(CURDATE()-INTERVAL 11 DAY,'VAN-001','Carlo Mendoza','Antipolo City','Electronic parts','Ongoing'),
(CURDATE()-INTERVAL 16 DAY,'VAN-002','Ramon Villanueva','Tagaytay City','Frozen food','Completed'),
(CURDATE()-INTERVAL 22 DAY,'TRK-001','Miguel Santos','Lucena City','Hardware supplies','Completed'),
(CURDATE()-INTERVAL 28 DAY,'TRK-002','Jose Ramirez','Subic, Zambales','Beverage crates','Pending'),
(CURDATE()-INTERVAL 34 DAY,'VAN-001','Carlo Mendoza','Cabanatuan City','Medical supplies','Completed'),
(CURDATE()-INTERVAL 41 DAY,'TRK-003','Daniel Cruz','Calamba, Laguna','Machine parts','Completed'),
(CURDATE()-INTERVAL 49 DAY,'VAN-002','Ramon Villanueva','Makati City','Restaurant supplies','Completed'),
(CURDATE()-INTERVAL 57 DAY,'TRK-001','Miguel Santos','Lipa City','Cement bags','Completed');

INSERT INTO fuel (fuel_date,unit_number,liters,amount) VALUES
(CURDATE()-INTERVAL 2 DAY,'TRK-001',82.50,5362.50),(CURDATE()-INTERVAL 6 DAY,'TRK-002',70.20,4563.00),
(CURDATE()-INTERVAL 10 DAY,'VAN-001',42.00,2730.00),(CURDATE()-INTERVAL 15 DAY,'VAN-002',48.70,3165.50),
(CURDATE()-INTERVAL 21 DAY,'TRK-001',88.10,5726.50),(CURDATE()-INTERVAL 27 DAY,'TRK-002',74.60,4849.00),
(CURDATE()-INTERVAL 33 DAY,'VAN-001',39.80,2587.00),(CURDATE()-INTERVAL 40 DAY,'TRK-003',95.40,6201.00),
(CURDATE()-INTERVAL 48 DAY,'VAN-002',45.30,2944.50),(CURDATE()-INTERVAL 56 DAY,'TRK-001',84.20,5473.00);

INSERT INTO maintenance (maintenance_date,unit_number,description,cost,status,attachment) VALUES
(CURDATE()-INTERVAL 4 DAY,'TRK-003','Transmission inspection and repair',28500.00,'Ongoing',NULL),
(CURDATE()-INTERVAL 8 DAY,'TRK-001','Engine oil and filter change',6800.00,'Completed',NULL),
(CURDATE()-INTERVAL 13 DAY,'VAN-001','Front brake pad replacement',9200.00,'Completed',NULL),
(CURDATE()-INTERVAL 18 DAY,'TRK-002','Wheel alignment and balancing',4500.00,'Completed',NULL),
(CURDATE()-INTERVAL 24 DAY,'VAN-002','Refrigeration unit service',12000.00,'Completed',NULL),
(CURDATE()-INTERVAL 30 DAY,'TRK-001','Replace two rear tires',22000.00,'Completed',NULL),
(CURDATE()-INTERVAL 36 DAY,'PUP-001','Battery and electrical diagnosis',7500.00,'Pending',NULL),
(CURDATE()-INTERVAL 42 DAY,'TRK-003','Clutch assembly inspection',15000.00,'Completed',NULL),
(CURDATE()-INTERVAL 50 DAY,'VAN-001','Air-conditioning cleaning',3800.00,'Completed',NULL),
(CURDATE()-INTERVAL 58 DAY,'TRK-002','Preventive maintenance service',8500.00,'Completed',NULL);

INSERT INTO deliveries (delivery_date,unit_number,customer,receipt_number,status) VALUES
(CURDATE()-INTERVAL 1 DAY,'TRK-001','BuildRight Construction','DR-2025-1041','Delivered'),
(CURDATE()-INTERVAL 5 DAY,'TRK-002','NorthMart Pampanga','DR-2025-1038','Delivered'),
(CURDATE()-INTERVAL 9 DAY,'VAN-001','MedSupply Central','DR-2025-1034','Pending'),
(CURDATE()-INTERVAL 14 DAY,'VAN-002','Highland Foods Inc.','DR-2025-1029','Delivered'),
(CURDATE()-INTERVAL 20 DAY,'TRK-001','Quezon Home Depot','DR-2025-1025','Delivered'),
(CURDATE()-INTERVAL 26 DAY,'TRK-002','Harbor Beverage Co.','DR-2025-1019','Failed'),
(CURDATE()-INTERVAL 32 DAY,'VAN-001','Nueva Ecija Medical Center','DR-2025-1014','Delivered'),
(CURDATE()-INTERVAL 39 DAY,'TRK-003','Laguna Machine Works','DR-2025-1009','Delivered'),
(CURDATE()-INTERVAL 47 DAY,'VAN-002','Metro Restaurant Group','DR-2025-1004','Delivered'),
(CURDATE()-INTERVAL 55 DAY,'TRK-001','Lipa Builders Supply','DR-2025-0998','Delivered');

INSERT INTO expenses (expense_date,unit_number,description,amount) VALUES
(CURDATE()-INTERVAL 2 DAY,'TRK-001','Expressway toll fees',1450.00),(CURDATE()-INTERVAL 6 DAY,'TRK-002','Parking and terminal fees',650.00),
(CURDATE()-INTERVAL 10 DAY,'VAN-001','Vehicle wash and sanitation',800.00),(CURDATE()-INTERVAL 15 DAY,'VAN-002','Cold storage parking fee',1200.00),
(CURDATE()-INTERVAL 21 DAY,'TRK-001','Driver meal allowance',900.00),(CURDATE()-INTERVAL 27 DAY,'TRK-002','Expressway toll fees',1750.00),
(CURDATE()-INTERVAL 33 DAY,'VAN-001','Delivery permits',500.00),(CURDATE()-INTERVAL 40 DAY,'TRK-003','Overnight parking',1100.00),
(CURDATE()-INTERVAL 48 DAY,'VAN-002','Vehicle wash',650.00),(CURDATE()-INTERVAL 56 DAY,'TRK-001','Cargo straps and tarpaulin',2400.00);
