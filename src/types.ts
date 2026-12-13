export type Page =
  | 'Dashboard'
  | 'Vehicles'
  | 'Drivers'
  | 'Trips'
  | 'Fuel'
  | 'Maintenance'
  | 'Deliveries'
  | 'Expenses'
  | 'Reports';

export type ModulePageName = Exclude<Page, 'Dashboard' | 'Reports'>;
export type Row = Record<string, string | number>;

export const NAV_ITEMS: { label: Page; section?: string; badge?: number }[] = [
  { label: 'Dashboard', section: 'OVERVIEW' },
  { label: 'Vehicles', section: 'FLEET OPERATIONS' },
  { label: 'Drivers' },
  { label: 'Trips', badge: 8 },
  { label: 'Fuel' },
  { label: 'Maintenance', badge: 2 },
  { label: 'Deliveries', badge: 7 },
  { label: 'Expenses' },
  { label: 'Reports', section: 'ANALYTICS' },
];

export const INITIAL_DATA: Record<ModulePageName, Row[]> = {
  Vehicles: [
    { id: 1, unit: 'TRK-001', plate: 'NAA-1842', type: '10-Wheeler Truck', driver: 'Miguel Santos', nextService: 'in 1,200 km', odometer: '64,820 km', status: 'On trip' },
    { id: 2, unit: 'TRK-002', plate: 'NAB-2931', type: '6-Wheeler Truck', driver: 'Jose Ramirez', nextService: 'in 2,400 km', odometer: '48,150 km', status: 'Available' },
    { id: 3, unit: 'VAN-001', plate: 'NAC-4408', type: 'Panel Van', driver: 'Unassigned', nextService: 'in 3,800 km', odometer: '31,900 km', status: 'Available' },
    { id: 4, unit: 'VAN-002', plate: 'NAD-5517', type: 'Refrigerated Van', driver: 'Carlo Mendoza', nextService: 'in 950 km', odometer: '52,410 km', status: 'On trip' },
    { id: 5, unit: 'TRK-003', plate: 'NAE-6204', type: 'Prime Mover', driver: 'Unassigned', nextService: 'Jun 24', odometer: '84,210 km', status: 'In repair' },
    { id: 6, unit: 'PUP-001', plate: 'NAF-7390', type: 'Pickup Truck', driver: 'Unassigned', nextService: 'Paused', odometer: '91,040 km', status: 'Inactive' },
  ],
  Drivers: [
    { id: 1, name: 'Miguel Santos', contact: '0917 123 4567', license: 'N01-23-456789', vehicle: 'TRK-001', licenseExpires: 'Mar 2027', tripsMonth: 14, status: 'On trip' },
    { id: 2, name: 'Jose Ramirez', contact: '0918 234 5678', license: 'N02-18-234567', vehicle: 'Unassigned', licenseExpires: 'in 18 days', tripsMonth: 9, status: 'Available' },
    { id: 3, name: 'Carlo Mendoza', contact: '0919 345 6789', license: 'N03-20-345678', vehicle: 'VAN-002', licenseExpires: 'Nov 2026', tripsMonth: 11, status: 'On trip' },
    { id: 4, name: 'Ramon Villanueva', contact: '0920 456 7890', license: 'N04-19-456789', vehicle: 'TRK-002', licenseExpires: 'Jan 2027', tripsMonth: 8, status: 'Available' },
    { id: 5, name: 'Daniel Cruz', contact: '0921 567 8901', license: 'N05-17-567890', vehicle: 'Unassigned', licenseExpires: 'Aug 2026', tripsMonth: 3, status: 'Off duty' },
  ],
  Trips: [
    { id: 1, tripId: 'TRP-0108', unit: 'VAN-001', driver: 'Carlo Mendoza', origin: 'Quezon City', destination: 'Antipolo City', cargo: 'Electronic parts · 1.2 t', schedule: 'Left Jun 14, 8:00 AM', eta: 'Delayed 5 days', status: 'On the road' },
    { id: 2, tripId: 'TRP-0105', unit: 'VAN-002', driver: 'Ramon Villanueva', origin: 'Manila', destination: 'Tagaytay City', cargo: 'Frozen food · 800 kg', schedule: 'Due Jun 12, 6:00 AM', eta: 'Overdue 8 days', status: 'Scheduled' },
    { id: 3, tripId: 'TRP-0107', unit: 'TRK-001', driver: 'Miguel Santos', origin: 'Manila', destination: 'Batangas City', cargo: 'Construction materials · 6 t', schedule: 'Jun 18, 7:30 AM', eta: 'Took 4h 20m · 112 km', status: 'Completed' },
    { id: 4, tripId: 'TRP-0106', unit: 'TRK-002', driver: 'Jose Ramirez', origin: 'Pasig', destination: 'San Fernando', cargo: 'Packaged goods · 3.4 t', schedule: 'Jun 16, 9:00 AM', eta: 'Took 2h 45m · 74 km', status: 'Completed' },
  ],
  Fuel: [
    { id: 1, date: 'Jun 18, 2025', unit: 'TRK-001', driver: 'Miguel Santos', station: 'Petron · Diesel', liters: '82.5 L at ₱65.10', amount: '₱5,370.75', efficiency: '3.8 km/L', status: 'Normal' },
    { id: 2, date: 'Jun 16, 2025', unit: 'TRK-002', driver: 'Jose Ramirez', station: 'Shell · Diesel', liters: '70.2 L at ₱64.90', amount: '₱4,555.98', efficiency: '2.6 km/L', status: 'Low' },
    { id: 3, date: 'Jun 14, 2025', unit: 'VAN-001', driver: 'Carlo Mendoza', station: 'Caltex · Diesel', liters: '42.0 L at ₱65.30', amount: '₱2,742.60', efficiency: '8.1 km/L', status: 'Normal' },
  ],
  Maintenance: [
    { id: 1, unit: 'TRK-003', service: 'Transmission repair', type: 'Corrective', shop: 'AutoPro Service', dates: 'In since Jun 17 · back Jun 24', cost: '₱28,500', status: 'In the shop' },
    { id: 2, unit: 'TRK-002', service: 'Wheel alignment', type: 'Corrective', shop: 'No shop assigned', dates: 'Requested Jun 4', cost: '₱4,500', status: 'Waiting' },
    { id: 3, unit: 'TRK-001', service: 'Engine oil and filter', type: 'Preventive', shop: 'AutoPro Service', dates: 'Done Jun 13 · next in 10,000 km', cost: '₱6,800', status: 'Completed' },
  ],
  Deliveries: [
    { id: 1, date: 'Jun 19, 2025', unit: 'TRK-001', customer: 'BuildRight Construction', receipt: 'DR-2025-1041', status: 'Delivered' },
    { id: 2, date: 'Jun 17, 2025', unit: 'TRK-002', customer: 'NorthMart Pampanga', receipt: 'DR-2025-1038', status: 'Delivered' },
    { id: 3, date: 'Jun 15, 2025', unit: 'VAN-001', customer: 'MedSupply Central', receipt: 'DR-2025-1034', status: 'Pending' },
    { id: 4, date: 'Jun 12, 2025', unit: 'VAN-002', customer: 'Highland Foods Inc.', receipt: 'DR-2025-1029', status: 'Failed' },
  ],
  Expenses: [
    { id: 1, date: 'Jun 18, 2025', unit: 'TRK-001', category: 'Toll & Parking', description: 'SLEX & STAR Tollway', amount: '₱1,450.00', status: 'Approved' },
    { id: 2, date: 'Jun 16, 2025', unit: 'TRK-002', category: 'Allowance', description: 'Driver meal & lodging', amount: '₱1,200.00', status: 'Approved' },
    { id: 3, date: 'Jun 14, 2025', unit: 'VAN-001', category: 'Permits', description: 'City delivery pass', amount: '₱850.00', status: 'Pending' },
  ],
};

export const COMPILED_REPORTS = [
  { id: 1, title: 'Monthly Fleet Fuel & Efficiency', category: 'Fuel', period: 'Jun 2025', updated: 'Jun 20, 2025', summary: 'Total ₱35,185 across 8 refuels · 3.9 km/L avg' },
  { id: 2, title: 'Driver Trip & Compliance Roster', category: 'Drivers', period: 'Jun 2025', updated: 'Jun 20, 2025', summary: '5 drivers · 1 license expiring within 30 days' },
  { id: 3, title: 'Maintenance & Downtime Summary', category: 'Maintenance', period: 'Jun 2025', updated: 'Jun 19, 2025', summary: '2 open jobs (₱33,000 est.) · 4 completed' },
  { id: 4, title: 'Delivery Fulfillment & SLA Report', category: 'Deliveries', period: 'Jun 2025', updated: 'Jun 19, 2025', summary: '71% on-time delivery rate across 7 dispatches' },
];
