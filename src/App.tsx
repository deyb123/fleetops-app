import { FormEvent, useMemo, useState } from 'react'

type Page = 'Dashboard' | 'Vehicles' | 'Drivers' | 'Trips' | 'Fuel' | 'Maintenance' | 'Deliveries' | 'Expenses' | 'Reports'
type Row = Record<string, string | number>
type Profile = { name: string; email: string; contact: string; notifications: boolean; photo: string }
type HistoryEntry = { id: number; action: string; detail: string; category: 'Data' | 'Account' | 'System'; time: string; icon: string }
type NavigationContext = { status?: string; view?: 'grid' | 'table' }

const defaultProfile: Profile = { name: 'Alex Santos', email: 'alex.santos@fleetops.ph', contact: '+63 917 123 4567', notifications: true, photo: '' }
const defaultHistory: HistoryEntry[] = [
  { id: 3, action: 'Maintenance reminder created', detail: 'TRK-003 transmission inspection remains ongoing.', category: 'System', time: new Date(Date.now() - 12 * 60 * 1000).toISOString(), icon: 'tools' },
  { id: 2, action: 'Delivery status updated', detail: 'DR-2025-1041 was marked as delivered.', category: 'Data', time: new Date(Date.now() - 60 * 60 * 1000).toISOString(), icon: 'package' },
  { id: 1, action: 'Account signed in', detail: 'Administrator session started successfully.', category: 'Account', time: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), icon: 'users' },
]

const nav: { label: Page; icon: string; section?: string; count?: number }[] = [
  { label: 'Dashboard', icon: 'grid', section: 'OVERVIEW' },
  { label: 'Vehicles', icon: 'truck', section: 'FLEET OPERATIONS' },
  { label: 'Drivers', icon: 'users' },
  { label: 'Trips', icon: 'route', count: 8 },
  { label: 'Fuel', icon: 'fuel' },
  { label: 'Maintenance', icon: 'tools', count: 2 },
  { label: 'Deliveries', icon: 'package', count: 7 },
  { label: 'Expenses', icon: 'wallet' },
  { label: 'Reports', icon: 'chart', section: 'ANALYTICS' },
]

const initialData: Record<Exclude<Page, 'Dashboard' | 'Reports'>, Row[]> = {
  Vehicles: [
    { id: 1, unit: 'TRK-001', plate: 'NAA-1842', type: '10-Wheeler Truck', status: 'On trip', driver: 'Miguel Santos', nextService: 'in 1,200 km', odometer: '64,820 km' },
    { id: 2, unit: 'TRK-002', plate: 'NAB-2931', type: '6-Wheeler Truck', status: 'Available', driver: 'Jose Ramirez', nextService: 'in 2,400 km', odometer: '48,150 km' },
    { id: 3, unit: 'VAN-001', plate: 'NAC-4408', type: 'Panel Van', status: 'Available', driver: 'Unassigned', nextService: 'in 3,800 km', odometer: '31,900 km' },
    { id: 4, unit: 'VAN-002', plate: 'NAD-5517', type: 'Refrigerated Van', status: 'On trip', driver: 'Carlo Mendoza', nextService: 'in 950 km', odometer: '52,410 km' },
    { id: 5, unit: 'TRK-003', plate: 'NAE-6204', type: 'Prime Mover', status: 'In repair', driver: 'Unassigned', nextService: 'Jun 24', odometer: '84,210 km' },
    { id: 6, unit: 'PUP-001', plate: 'NAF-7390', type: 'Pickup Truck', status: 'Inactive', driver: 'Unassigned', nextService: 'Paused', odometer: '91,040 km' },
  ],
  Drivers: [
    { id: 1, name: 'Miguel Santos', contact: '0917 123 4567', license: 'N01-23-456789', status: 'On trip', vehicle: 'TRK-001', licenseExpires: 'Mar 2027', licenseDaysLeft: 630, tripsMonth: 14 },
    { id: 2, name: 'Jose Ramirez', contact: '0918 234 5678', license: 'N02-18-234567', status: 'Available', vehicle: 'Unassigned', licenseExpires: 'in 18 days', licenseDaysLeft: 18, tripsMonth: 9 },
    { id: 3, name: 'Carlo Mendoza', contact: '0919 345 6789', license: 'N03-20-345678', status: 'On trip', vehicle: 'VAN-002', licenseExpires: 'Nov 2026', licenseDaysLeft: 510, tripsMonth: 11 },
    { id: 4, name: 'Ramon Villanueva', contact: '0920 456 7890', license: 'N04-19-456789', status: 'Available', vehicle: 'TRK-002', licenseExpires: 'Jan 2027', licenseDaysLeft: 580, tripsMonth: 8 },
    { id: 5, name: 'Daniel Cruz', contact: '0921 567 8901', license: 'N05-17-567890', status: 'Off duty', vehicle: 'Unassigned', licenseExpires: 'Aug 2026', licenseDaysLeft: 420, tripsMonth: 3, reason: 'On leave', returnDate: 'Jun 30' },
  ],
  Trips: [
    { id: 1, tripId: 'TRP-0108', date: 'Jun 14, 2025', unit: 'VAN-001', driver: 'Carlo Mendoza', origin: 'Quezon City', destination: 'Antipolo City', cargo: 'Electronic parts', weight: '1.2 t', schedule: 'Left Jun 14, 8:00 AM', eta: 'ETA was Jun 15', attention: 'Delayed 5 days', progress: 65, status: 'On the road' },
    { id: 2, tripId: 'TRP-0105', date: 'Jun 12, 2025', unit: 'VAN-002', driver: 'Ramon Villanueva', origin: 'Manila', destination: 'Tagaytay City', cargo: 'Frozen food', weight: '800 kg', schedule: 'Due Jun 12, 6:00 AM', eta: 'Not started', attention: 'Overdue 8 days', status: 'Scheduled' },
    { id: 3, tripId: 'TRP-0107', date: 'Jun 18, 2025', unit: 'TRK-001', driver: 'Miguel Santos', origin: 'Manila', destination: 'Batangas City', cargo: 'Construction materials', weight: '6 t', schedule: 'Jun 18, 7:30 AM', eta: 'Took 4h 20m · 112 km', status: 'Completed' },
    { id: 4, tripId: 'TRP-0106', date: 'Jun 16, 2025', unit: 'TRK-002', driver: 'Jose Ramirez', origin: 'Pasig', destination: 'San Fernando', cargo: 'Packaged goods', weight: '3.4 t', schedule: 'Jun 16, 9:00 AM', eta: 'Took 2h 45m · 74 km', status: 'Completed' },
    { id: 5, tripId: 'TRP-0104', date: 'Jun 10, 2025', unit: 'TRK-001', driver: 'Miguel Santos', origin: 'Manila', destination: 'Lucena City', cargo: 'Hardware supplies', weight: '4.8 t', schedule: 'Jun 10, 7:00 AM', eta: 'Took 3h 50m · 132 km', status: 'Completed' },
    { id: 6, tripId: 'TRP-0103', date: 'Jun 8, 2025', unit: 'TRK-002', driver: 'Jose Ramirez', origin: 'Quezon City', destination: 'Subic, Zambales', cargo: 'Beverage crates', weight: '5.1 t', schedule: 'Jun 8, 6:30 AM', eta: 'Took 3h 15m · 126 km', status: 'Completed' },
    { id: 7, tripId: 'TRP-0102', date: 'Jun 5, 2025', unit: 'VAN-001', driver: 'Carlo Mendoza', origin: 'Manila', destination: 'Cabanatuan City', cargo: 'Medical supplies', weight: '950 kg', schedule: 'Jun 5, 8:00 AM', eta: 'Took 3h 05m · 116 km', status: 'Completed' },
    { id: 8, tripId: 'TRP-0101', date: 'Jun 3, 2025', unit: 'VAN-002', driver: 'Ramon Villanueva', origin: 'Pasig', destination: 'Makati City', cargo: 'Restaurant supplies', weight: '620 kg', schedule: 'Jun 3, 10:00 AM', eta: 'Took 45m · 14 km', status: 'Completed' },
  ],
  Fuel: [
    { id: 1, date: 'Jun 18, 2025', unit: 'TRK-001', driver: 'Miguel Santos', station: 'Petron', fuelType: 'Diesel', liters: '82.5 L', pricePerLiter: '₱65.10', amount: '₱5,370.75', efficiency: '3.8 km/L' },
    { id: 2, date: 'Jun 16, 2025', unit: 'TRK-002', driver: 'Jose Ramirez', station: 'Shell', fuelType: 'Diesel', liters: '70.2 L', pricePerLiter: '₱64.90', amount: '₱4,555.98', efficiency: '2.6 km/L', lowEfficiency: 'Low' },
    { id: 3, date: 'Jun 14, 2025', unit: 'VAN-001', driver: 'Carlo Mendoza', station: 'Caltex', fuelType: 'Diesel', liters: '42.0 L', pricePerLiter: '₱65.30', amount: '₱2,742.60', efficiency: '8.1 km/L' },
    { id: 4, date: 'Jun 12, 2025', unit: 'VAN-002', driver: 'Ramon Villanueva', station: 'Petron', fuelType: 'Diesel', liters: '48.7 L', pricePerLiter: '₱65.00', amount: '₱3,165.50', efficiency: '7.4 km/L' },
    { id: 5, date: 'Jun 9, 2025', unit: 'TRK-001', driver: 'Miguel Santos', station: 'Phoenix', fuelType: 'Diesel', liters: '88.1 L', pricePerLiter: '₱64.80', amount: '₱5,708.88', efficiency: '3.9 km/L' },
    { id: 6, date: 'Jun 6, 2025', unit: 'TRK-002', driver: 'Jose Ramirez', station: 'Shell', fuelType: 'Diesel', liters: '74.6 L', pricePerLiter: '₱65.00', amount: '₱4,849.00', efficiency: '3.5 km/L' },
    { id: 7, date: 'Jun 3, 2025', unit: 'VAN-001', driver: 'Carlo Mendoza', station: 'Caltex', fuelType: 'Diesel', liters: '39.8 L', pricePerLiter: '₱65.20', amount: '₱2,594.96', efficiency: '8.0 km/L' },
    { id: 8, date: 'May 30, 2025', unit: 'TRK-003', driver: 'Unassigned', station: 'Petron', fuelType: 'Diesel', liters: '95.4 L', pricePerLiter: '₱65.00', amount: '₱6,201.00', efficiency: '3.1 km/L' },
  ],
  Maintenance: [
    { id: 1, date: 'Jun 17, 2025', unit: 'TRK-003', description: 'Transmission repair', serviceType: 'Corrective', odometer: 'at 84,210 km', shop: 'AutoPro Service', datesNote: 'In since Jun 17 · back Jun 24', cost: '₱28,500', costLabel: 'Estimate', statusNote: 'Day 3 of 7', status: 'In the shop' },
    { id: 2, date: 'Jun 4, 2025', unit: 'TRK-002', description: 'Wheel alignment', serviceType: 'Corrective', odometer: 'requested Jun 4', shop: 'No shop assigned', datesNote: 'Not scheduled', cost: '₱4,500', costLabel: 'Estimate', statusNote: '16 days, no date set', status: 'Waiting' },
    { id: 3, date: 'Jun 13, 2025', unit: 'TRK-001', description: 'Engine oil and filter', serviceType: 'Preventive', odometer: 'at 82,900 km', shop: 'AutoPro Service', datesNote: 'Done Jun 13 · next in 10,000 km', cost: '₱6,800', costLabel: 'Actual', status: 'Completed' },
    { id: 4, date: 'Jun 9, 2025', unit: 'VAN-001', description: 'Front brake pad replacement', serviceType: 'Preventive', odometer: 'at 31,400 km', shop: 'Metro Fleet Care', datesNote: 'Done Jun 9 · next in 15,000 km', cost: '₱9,200', costLabel: 'Actual', status: 'Completed' },
    { id: 5, date: 'May 28, 2025', unit: 'VAN-002', description: 'Refrigeration unit service', serviceType: 'Preventive', odometer: 'at 51,900 km', shop: 'ColdChain Tech', datesNote: 'Done May 28 · next in 10,000 km', cost: '₱12,000', costLabel: 'Actual', status: 'Completed' },
    { id: 6, date: 'May 22, 2025', unit: 'TRK-001', description: 'Replace two rear tires', serviceType: 'Corrective', odometer: 'at 81,200 km', shop: 'AutoPro Service', datesNote: 'Done May 22', cost: '₱22,000', costLabel: 'Actual', status: 'Completed' },
  ],
  Deliveries: [
    { id: 1, date: 'Jun 19, 2025', unit: 'TRK-001', customer: 'BuildRight Construction', receipt: 'DR-2025-1041', status: 'Delivered' },
    { id: 2, date: 'Jun 17, 2025', unit: 'TRK-002', customer: 'NorthMart Pampanga', receipt: 'DR-2025-1038', status: 'Delivered' },
    { id: 3, date: 'Jun 15, 2025', unit: 'VAN-001', customer: 'MedSupply Central', receipt: 'DR-2025-1034', status: 'Pending' },
    { id: 4, date: 'Jun 12, 2025', unit: 'VAN-002', customer: 'Highland Foods Inc.', receipt: 'DR-2025-1029', status: 'Failed' },
    { id: 5, date: 'Jun 10, 2025', unit: 'TRK-001', customer: 'Quezon Home Depot', receipt: 'DR-2025-1025', status: 'Delivered' },
    { id: 6, date: 'Jun 7, 2025', unit: 'TRK-002', customer: 'Harbor Beverage Co.', receipt: 'DR-2025-1019', status: 'Delivered' },
    { id: 7, date: 'Jun 4, 2025', unit: 'VAN-001', customer: 'Nueva Ecija Medical Center', receipt: 'DR-2025-1014', status: 'Delivered' },
  ],
  Expenses: [
    { id: 1, date: 'Jun 18, 2025', unit: 'TRK-001', description: 'Expressway toll fees', amount: '₱1,450.00' },
    { id: 2, date: 'Jun 16, 2025', unit: 'TRK-002', description: 'Parking and terminal fees', amount: '₱650.00' },
    { id: 3, date: 'Jun 14, 2025', unit: 'VAN-001', description: 'Vehicle wash and sanitation', amount: '₱800.00' },
    { id: 4, date: 'Jun 12, 2025', unit: 'VAN-002', description: 'Cold storage parking fee', amount: '₱1,200.00' },
    { id: 5, date: 'Jun 9, 2025', unit: 'TRK-001', description: 'Driver meal allowance', amount: '₱900.00' },
    { id: 6, date: 'Jun 6, 2025', unit: 'TRK-002', description: 'Expressway toll fees', amount: '₱1,750.00' },
    { id: 7, date: 'Jun 2, 2025', unit: 'TRK-003', description: 'Overnight parking', amount: '₱1,100.00' },
  ],
}

const pageDescriptions: Record<Page, string> = {
  Dashboard: 'Your fleet at a glance. Track operations, costs, and activity.',
  Vehicles: 'Manage vehicles, availability, and fleet status.',
  Drivers: 'Manage driver records, licenses, and availability.',
  Trips: 'Plan and monitor every trip across your fleet.',
  Fuel: 'Track fuel consumption and spending by vehicle.',
  Maintenance: 'Keep vehicles safe, compliant, and road-ready.',
  Deliveries: 'Monitor customer deliveries and fulfillment status.',
  Expenses: 'Record and review operating expenses.',
  Reports: 'Analyze fleet performance and operating costs.',
}

const columnMap: Record<Exclude<Page, 'Dashboard' | 'Reports'>, { key: string; label: string }[]> = {
  Vehicles: [{ key: 'unit', label: 'Unit number' }, { key: 'plate', label: 'Plate number' }, { key: 'type', label: 'Vehicle type' }, { key: 'status', label: 'Status' }],
  Drivers: [{ key: 'name', label: 'Driver name' }, { key: 'contact', label: 'Contact' }, { key: 'license', label: 'License number' }, { key: 'status', label: 'Status' }],
  Trips: [{ key: 'date', label: 'Date' }, { key: 'unit', label: 'Unit' }, { key: 'driver', label: 'Driver' }, { key: 'destination', label: 'Destination' }, { key: 'cargo', label: 'Cargo' }, { key: 'status', label: 'Status' }],
  Fuel: [{ key: 'date', label: 'Date' }, { key: 'unit', label: 'Unit' }, { key: 'liters', label: 'Liters' }, { key: 'amount', label: 'Amount' }],
  Maintenance: [{ key: 'date', label: 'Date' }, { key: 'unit', label: 'Unit' }, { key: 'description', label: 'Description' }, { key: 'cost', label: 'Cost' }, { key: 'status', label: 'Status' }],
  Deliveries: [{ key: 'date', label: 'Date' }, { key: 'unit', label: 'Unit' }, { key: 'customer', label: 'Customer' }, { key: 'receipt', label: 'Receipt' }, { key: 'status', label: 'Status' }],
  Expenses: [{ key: 'date', label: 'Date' }, { key: 'unit', label: 'Unit' }, { key: 'description', label: 'Description' }, { key: 'amount', label: 'Amount' }],
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    truck: <><path d="M3 6h11v11H3z" /><path d="M14 10h4l3 3v4h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
    users: <><circle cx="9" cy="8" r="4" /><path d="M3 21v-2a6 6 0 0 1 12 0v2M16 4.5a4 4 0 0 1 0 7.5M17 15a5 5 0 0 1 4 5" /></>,
    route: <><circle cx="6" cy="19" r="2" /><circle cx="18" cy="5" r="2" /><path d="M8 19h3a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></>,
    fuel: <><path d="M4 22V3h10v19M3 22h13M7 7h4" /><path d="M14 8h3l3 3v7a2 2 0 0 1-4 0v-3" /></>,
    tools: <><path d="m14.5 6.5 3-3a4 4 0 0 1-5 5L5 16l3 3 7.5-7.5a4 4 0 0 1 5-5l-3 3" /><path d="m4 4 16 16" /></>,
    package: <><path d="m3 7 9 5 9-5-9-5z" /><path d="M3 7v10l9 5 9-5V7M12 12v10" /></>,
    wallet: <><path d="M3 6h16a2 2 0 0 1 2 2v11H5a2 2 0 0 1-2-2z" /><path d="M3 7V5a2 2 0 0 1 2-2h13v4M16 12h5" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    logout: <><path d="M10 17l5-5-5-5M15 12H3M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" /></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    trend: <path d="m3 17 6-6 4 4 8-9M15 6h6v6" />,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
    alert: <><path d="M12 3 2.5 20h19z" /><path d="M12 9v4M12 17h.01" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function ProfileAvatar({ profile, className = '' }: { profile: Profile; className?: string }) {
  const letters = profile.name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase() || 'AS'
  return <span className={`avatar ${className}`}>{profile.photo ? <img src={profile.photo} alt="" /> : letters}</span>
}

function Badge({ value }: { value: string }) {
  const tone = ['Active', 'Available', 'Completed', 'Delivered'].includes(value) ? 'green' : ['Ongoing', 'On trip', 'On the road', 'In the shop'].includes(value) ? 'blue' : ['Pending', 'In repair', 'Under Repair', 'Waiting'].includes(value) ? 'amber' : ['Inactive', 'Off duty', 'Scheduled'].includes(value) ? 'gray' : 'red'
  const iconName = ['In repair', 'In the shop'].includes(value) ? 'tools' : ['On trip', 'On the road'].includes(value) ? 'route' : ['Available', 'Completed'].includes(value) ? 'check' : null
  return <span className={`badge ${tone}`}>{iconName ? <Icon name={iconName} size={13} /> : <i />}{value}</span>
}

type ModuleName = Exclude<Page, 'Dashboard' | 'Reports'>
type Tone = 'blue' | 'green' | 'amber' | 'red' | 'slate'
type Metric = { label: string; value: string; hint: string; tone: Tone }
type Attention = { id: string; tone: Tone; icon: string; title: string; meta: string; page: Page }

const num = (value: string | number | undefined) => Number(String(value ?? 0).replace(/[^0-9.]/g, '')) || 0
const peso = (value: number) => `₱${Math.round(value).toLocaleString('en-US')}`
const initials = (name: string) => name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()
const percent = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0)
const statusTone = (value: string): Tone =>
  ['Active', 'Available', 'Completed', 'Delivered'].includes(value) ? 'green' : ['Ongoing', 'On trip'].includes(value) ? 'blue' : ['Pending', 'In repair', 'Under Repair'].includes(value) ? 'amber' : value === 'Inactive' ? 'slate' : 'red'

const singular: Record<ModuleName, string> = {
  Vehicles: 'vehicle', Drivers: 'driver', Trips: 'trip', Fuel: 'fuel log', Maintenance: 'service record', Deliveries: 'delivery', Expenses: 'expense',
}

const statusOptions: Partial<Record<ModuleName, string[]>> = {
  Vehicles: ['Active', 'Under Repair', 'Inactive'],
  Drivers: ['Active', 'Inactive'],
  Trips: ['Pending', 'Ongoing', 'Completed'],
  Maintenance: ['Pending', 'Ongoing', 'Completed'],
  Deliveries: ['Delivered', 'Pending', 'Failed'],
}

// Summary numbers shown above each list page, calculated from that page's records.
function getMetrics(page: ModuleName, rows: Row[]): Metric[] {
  const count = (status: string) => rows.filter(row => row.status === status).length
  const sum = (key: string) => rows.reduce((total, row) => total + num(row[key]), 0)
  switch (page) {
    case 'Vehicles': return [
      { label: 'Fleet size', value: String(rows.length), hint: 'Registered units', tone: 'blue' },
      { label: 'Available', value: String(count('Active')), hint: `${percent(count('Active'), rows.length)}% ready for dispatch`, tone: 'green' },
      { label: 'Under repair', value: String(count('Under Repair')), hint: 'Currently in the workshop', tone: 'amber' },
      { label: 'Inactive', value: String(count('Inactive')), hint: 'Parked or out of service', tone: 'slate' },
    ]
    case 'Drivers': return [
      { label: 'Total drivers', value: String(rows.length), hint: 'On the roster', tone: 'blue' },
      { label: 'Active', value: String(count('Active')), hint: 'Available for trips', tone: 'green' },
      { label: 'Inactive', value: String(count('Inactive')), hint: 'On leave or off duty', tone: 'slate' },
      { label: 'Availability', value: `${percent(count('Active'), rows.length)}%`, hint: 'Share of active drivers', tone: 'amber' },
    ]
    case 'Trips': return [
      { label: 'Total trips', value: String(rows.length), hint: 'Logged this period', tone: 'blue' },
      { label: 'Completed', value: String(count('Completed')), hint: `${percent(count('Completed'), rows.length)}% completion rate`, tone: 'green' },
      { label: 'On the road', value: String(count('Ongoing')), hint: 'Currently in transit', tone: 'amber' },
      { label: 'Scheduled', value: String(count('Pending')), hint: 'Waiting to depart', tone: 'slate' },
    ]
    case 'Fuel': {
      const liters = sum('liters')
      const amount = sum('amount')
      return [
        { label: 'Fuel spend', value: peso(amount), hint: `${rows.length} refuels recorded`, tone: 'blue' },
        { label: 'Liters consumed', value: `${liters.toLocaleString('en-US', { maximumFractionDigits: 1 })} L`, hint: 'Across all units', tone: 'green' },
        { label: 'Average price', value: `₱${(liters ? amount / liters : 0).toFixed(2)}`, hint: 'Per liter', tone: 'amber' },
        { label: 'Average refuel', value: `${(rows.length ? liters / rows.length : 0).toFixed(1)} L`, hint: 'Per fill-up', tone: 'slate' },
      ]
    }
    case 'Maintenance': return [
      { label: 'Maintenance spend', value: peso(sum('cost')), hint: `${rows.length} service records`, tone: 'blue' },
      { label: 'Completed', value: String(count('Completed')), hint: 'Closed jobs', tone: 'green' },
      { label: 'In progress', value: String(count('Ongoing')), hint: 'Vehicles in the workshop', tone: 'amber' },
      { label: 'Pending', value: String(count('Pending')), hint: 'Waiting to be scheduled', tone: 'red' },
    ]
    case 'Deliveries': return [
      { label: 'Success rate', value: `${percent(count('Delivered'), rows.length)}%`, hint: `${rows.length} deliveries this period`, tone: 'blue' },
      { label: 'Delivered', value: String(count('Delivered')), hint: 'Received by customer', tone: 'green' },
      { label: 'Pending', value: String(count('Pending')), hint: 'Out for delivery', tone: 'amber' },
      { label: 'Failed', value: String(count('Failed')), hint: 'Needs rescheduling', tone: 'red' },
    ]
    case 'Expenses': {
      const total = sum('amount')
      const largest = rows.reduce((max, row) => Math.max(max, num(row.amount)), 0)
      return [
        { label: 'Total expenses', value: peso(total), hint: 'Excludes fuel and repairs', tone: 'blue' },
        { label: 'Entries', value: String(rows.length), hint: 'Receipts recorded', tone: 'green' },
        { label: 'Largest expense', value: peso(largest), hint: 'Single entry', tone: 'amber' },
        { label: 'Average entry', value: peso(rows.length ? total / rows.length : 0), hint: 'Per receipt', tone: 'slate' },
      ]
    }
  }
}

const monthlyCosts = [
  { month: 'Jan', fuel: 38200, maintenance: 21400, expenses: 6100 },
  { month: 'Feb', fuel: 41500, maintenance: 17800, expenses: 6900 },
  { month: 'Mar', fuel: 43900, maintenance: 26300, expenses: 5800 },
  { month: 'Apr', fuel: 40200, maintenance: 31100, expenses: 7600 },
  { month: 'May', fuel: 46100, maintenance: 23900, expenses: 7200 },
  { month: 'Jun', fuel: 48300, maintenance: 28500, expenses: 7930 },
]
const monthTotal = (month: (typeof monthlyCosts)[number]) => month.fuel + month.maintenance + month.expenses

function Dashboard({ data, goTo }: { data: typeof initialData; goTo: (page: Page, context?: NavigationContext) => void }) {
  const vehicles = data.Vehicles
  const active = vehicles.filter(vehicle => vehicle.status === 'Active').length
  const repair = vehicles.filter(vehicle => vehicle.status === 'Under Repair').length
  const inactive = vehicles.length - active - repair
  const activeDrivers = data.Drivers.filter(driver => driver.status === 'Active').length
  const onTheRoad = data.Trips.filter(trip => trip.status === 'Ongoing').length
  const current = monthlyCosts[monthlyCosts.length - 1]
  const currentTotal = monthTotal(current)
  const costChange = ((currentTotal - monthTotal(monthlyCosts[monthlyCosts.length - 2])) / monthTotal(monthlyCosts[monthlyCosts.length - 2])) * 100
  const attention: Attention[] = [
    ...vehicles.filter(vehicle => vehicle.status === 'Under Repair').map(vehicle => ({ id: `v${vehicle.id}`, tone: 'red' as Tone, icon: 'truck', title: `${vehicle.unit} is under repair`, meta: `${vehicle.type} · unavailable for dispatch`, page: 'Vehicles' as Page })),
    ...data.Maintenance.filter(job => job.status !== 'Completed').map(job => ({ id: `m${job.id}`, tone: 'amber' as Tone, icon: 'tools', title: `${job.unit} · ${job.description}`, meta: `${job.status} · ${job.cost}`, page: 'Maintenance' as Page })),
    ...data.Deliveries.filter(delivery => delivery.status === 'Failed').map(delivery => ({ id: `d${delivery.id}`, tone: 'red' as Tone, icon: 'package', title: `Failed delivery to ${delivery.customer}`, meta: `${delivery.receipt} · ${delivery.unit}`, page: 'Deliveries' as Page })),
  ].slice(0, 5)

  return <>
    <section className="dashboard-hero-grid">
      <div className="hero-copy dashboard-copy-card">
        <h2>FleetOps Logistics</h2>
        <p>Coordinate vehicles, drivers, deliveries, and costs from one connected command center.</p>
        <div className="hero-actions"><button className="hero-primary" onClick={() => goTo('Trips', { status: 'Ongoing' })}>Track active trips <Icon name="chevron" size={15} /></button><button className="hero-secondary" onClick={() => goTo('Vehicles', { view: 'grid' })}>View fleet</button></div>
        <div className="hero-signal"><span><strong>{active}</strong> vehicles ready</span><span><strong>{onTheRoad}</strong> on the road</span><span><strong>{attention.length}</strong> alerts open</span></div>
      </div>
      <div className="hero-visual dashboard-visual-card"><img src="/fleet-logistics-3d.png" alt="3D logistics distribution center with trucks and delivery routes" style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', transform: 'none', mixBlendMode: 'normal', filter: 'none', imageRendering: 'auto', display: 'block', margin: 'auto' }} /></div>
    </section>
    <div className="kpi-grid">
      <article className="kpi">
        <div className="kpi-head"><span>Fleet availability</span><i className="kpi-icon blue"><Icon name="truck" size={18} /></i></div>
        <strong>{active}<small>of {vehicles.length} units</small></strong>
        <div className="kpi-meter"><i style={{ width: `${percent(active, vehicles.length)}%` }} /></div>
        <p>{percent(active, vehicles.length)}% ready for dispatch</p>
      </article>
      <article className="kpi">
        <div className="kpi-head"><span>Active drivers</span><i className="kpi-icon green"><Icon name="users" size={18} /></i></div>
        <strong>{activeDrivers}<small>of {data.Drivers.length} drivers</small></strong>
        <p><span className="live-dot" />{onTheRoad} on the road right now</p>
      </article>
      <article className="kpi">
        <div className="kpi-head"><span>Trips this month</span><i className="kpi-icon amber"><Icon name="route" size={18} /></i></div>
        <strong>18</strong>
        <p><span className="delta good"><Icon name="trend" size={13} />12.5%</span>compared with May</p>
      </article>
      <article className="kpi">
        <div className="kpi-head"><span>Operating cost · June</span><i className="kpi-icon slate"><Icon name="wallet" size={18} /></i></div>
        <strong>{peso(currentTotal)}</strong>
        <p><span className={`delta ${costChange > 0 ? 'bad' : 'good'}`}><Icon name="trend" size={13} />{Math.abs(costChange).toFixed(1)}%</span>compared with May</p>
      </article>
    </div>

    <div className="dash-grid">
      <section className="panel">
        <header className="panel-heading">
          <div><h2>Operating costs</h2><p>Fuel, maintenance, and other expenses each month</p></div>
          <div className="chart-legend"><span><i className="seg-fuel" />Fuel</span><span><i className="seg-maint" />Maintenance</span><span><i className="seg-other" />Other</span></div>
        </header>
        <div className="bar-chart">
          <div className="bar-axis"><span>₱100k</span><span>₱75k</span><span>₱50k</span><span>₱25k</span><span>₱0</span></div>
          <div className="bar-plot">
            {monthlyCosts.map((month, index) => <div className={`bar-col ${index === monthlyCosts.length - 1 ? 'current' : ''}`} key={month.month}>
              <div className="bar-area">
                <div className="bar-stack" style={{ height: `${(monthTotal(month) / 100000) * 100}%` }}>
                  <em className="bar-tip">{peso(monthTotal(month))}</em>
                  <i className="seg-other" style={{ flexGrow: month.expenses }} />
                  <i className="seg-maint" style={{ flexGrow: month.maintenance }} />
                  <i className="seg-fuel" style={{ flexGrow: month.fuel }} />
                </div>
              </div>
              <span>{month.month}</span>
            </div>)}
          </div>
        </div>
        <footer className="cost-summary">
          <div><span><i className="seg-fuel" />Fuel</span><strong>{peso(current.fuel)}</strong><small>{percent(current.fuel, currentTotal)}% of June</small></div>
          <div><span><i className="seg-maint" />Maintenance</span><strong>{peso(current.maintenance)}</strong><small>{percent(current.maintenance, currentTotal)}% of June</small></div>
          <div><span><i className="seg-other" />Other</span><strong>{peso(current.expenses)}</strong><small>{percent(current.expenses, currentTotal)}% of June</small></div>
        </footer>
      </section>

      <section className="panel">
        <header className="panel-heading"><div><h2>Needs attention</h2><p>{attention.length ? `${attention.length} open items to review` : 'Nothing needs your attention'}</p></div></header>
        {attention.length ? <ul className="attention-list">
          {attention.map(item => <li key={item.id}><button onClick={() => goTo(item.page)}>
            <i className={`tone-icon ${item.tone}`}><Icon name={item.icon} size={17} /></i>
            <span><strong>{item.title}</strong><small>{item.meta}</small></span>
            <Icon name="chevron" size={16} />
          </button></li>)}
        </ul> : <div className="empty-state compact"><i><Icon name="check" size={20} /></i><h3>All clear</h3><p>No repairs, open jobs, or failed deliveries.</p></div>}
      </section>
    </div>

    <div className="dash-grid reverse">
      <section className="panel">
        <header className="panel-heading"><div><h2>Fleet status</h2><p>{vehicles.length} registered vehicles</p></div><button className="text-button" onClick={() => goTo('Vehicles')}>View fleet <Icon name="chevron" size={15} /></button></header>
        <div className="fleet-bar"><i className="seg-active" style={{ flexGrow: active }} /><i className="seg-repair" style={{ flexGrow: repair }} /><i className="seg-inactive" style={{ flexGrow: inactive }} /></div>
        <div className="fleet-legend"><span><i className="seg-active" />Active <b>{active}</b></span><span><i className="seg-repair" />Repair <b>{repair}</b></span><span><i className="seg-inactive" />Inactive <b>{inactive}</b></span></div>
        <ul className="fleet-list">
          {vehicles.map(vehicle => <li key={vehicle.id}><span className="unit-chip"><Icon name="truck" size={14} />{vehicle.unit}</span><small>{vehicle.type}</small><Badge value={String(vehicle.status)} /></li>)}
        </ul>
      </section>

      <section className="panel">
        <header className="panel-heading"><div><h2>Recent trips</h2><p>Latest dispatches across the fleet</p></div><button className="text-button" onClick={() => goTo('Trips')}>View all trips <Icon name="chevron" size={15} /></button></header>
        <ul className="trip-list">
          {data.Trips.slice(0, 5).map(trip => <li key={trip.id}>
            <div className="trip-route"><strong>{trip.destination}</strong><small>{trip.cargo}</small></div>
            <div className="trip-meta"><span className="person"><i>{initials(String(trip.driver))}</i>{trip.driver}</span></div>
            <span className="unit-chip"><Icon name="truck" size={14} />{trip.unit}</span>
            <time>{trip.date}</time>
            <Badge value={String(trip.status)} />
          </li>)}
        </ul>
      </section>
    </div>
  </>
}

function renderCell(key: string, row: Row) {
  const value = row[key]
  if (key === 'status') return <Badge value={String(value)} />
  if (key === 'unit') return <span className="unit-chip"><Icon name="truck" size={14} />{value}</span>
  if (key === 'name' || key === 'driver') return <span className="person"><i>{initials(String(value))}</i>{value}</span>
  return value
}

const cellClass = (key: string) => ['amount', 'cost', 'liters'].includes(key) ? 'num' : key === 'date' ? 'muted' : key === 'description' ? 'wrap' : ''

function ModulePage({ page, rows, initialStatus = 'All', initialView, onDelete, onAdd, onEdit, onDuplicate }: { page: ModuleName; rows: Row[]; initialStatus?: string; initialView?: 'grid' | 'table'; onDelete: (row: Row) => void; onAdd: () => void; onEdit: (row: Row) => void; onDuplicate?: (row: Row) => void }) {
  const supportsGrid = page === 'Vehicles' || page === 'Drivers'
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(initialStatus)
  const [typeFilter, setTypeFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'attention' | 'unit'>('attention')
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const [view, setView] = useState<'grid' | 'table'>(initialView ?? (supportsGrid ? 'grid' : 'table'))
  const [pageIndex, setPageIndex] = useState(0)
  const columns = columnMap[page]
  const options = page === 'Vehicles' ? ['Available', 'On trip', 'In repair', 'Inactive'] : page === 'Drivers' ? ['On trip', 'Available', 'Off duty', 'License expiring'] : page === 'Trips' ? ['Scheduled', 'On the road', 'Completed', 'Cancelled', 'Needs attention'] : page === 'Maintenance' ? ['Scheduled', 'In the shop', 'Waiting', 'Completed'] : statusOptions[page]
  const filtered = rows
    .filter(row => Object.values(row).join(' ').toLowerCase().includes(search.toLowerCase()) && (status === 'All' || (status === 'License expiring' ? Number(row.licenseDaysLeft ?? 999) <= 30 : status === 'Needs attention' ? Boolean(row.attention) : row.status === status)) && (page !== 'Vehicles' || typeFilter === 'All' || String(row.type).toLowerCase().includes(typeFilter.toLowerCase())))
    .sort((a, b) => {
      if (page === 'Trips') {
        const p: Record<string, number> = { 'On the road': 0, 'Scheduled': 1, 'Completed': 2, 'Cancelled': 3 };
        return (p[String(a.status)] ?? 9) - (p[String(b.status)] ?? 9);
      }
      if (page === 'Drivers') {
        if (sortBy === 'unit') return String(a.name).localeCompare(String(b.name));
        return Number(a.licenseDaysLeft ?? 999) - Number(b.licenseDaysLeft ?? 999);
      }
      if (page !== 'Vehicles') return 0;
      if (sortBy === 'unit') return String(a.unit).localeCompare(String(b.unit));
      const priority: Record<string, number> = { 'In repair': 0, 'Inactive': 1, 'On trip': 2, 'Available': 3 };
      return (priority[String(a.status)] ?? 9) - (priority[String(b.status)] ?? 9);
    })
  const pageSize = 8
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(pageIndex, pageCount - 1)
  const visible = filtered.slice(currentPage * pageSize, currentPage * pageSize + pageSize)
  const clearFilters = () => { setSearch(''); setStatus('All'); setTypeFilter('All'); setPageIndex(0) }

  return <>
    {page === 'Vehicles' ? (
      <div className="metric-strip">
        {[
          { label: 'All vehicles', status: 'All', value: rows.length, tone: 'blue' },
          { label: 'Available', status: 'Available', value: rows.filter(r => r.status === 'Available').length, tone: 'green' },
          { label: 'On trip', status: 'On trip', value: rows.filter(r => r.status === 'On trip').length, tone: 'blue' },
          { label: 'In repair', status: 'In repair', value: rows.filter(r => r.status === 'In repair').length, tone: 'amber' },
          { label: 'Inactive', status: 'Inactive', value: rows.filter(r => r.status === 'Inactive').length, tone: 'slate' },
        ].map(card => (
          <button key={card.status} type="button" onClick={() => { setStatus(card.status); setPageIndex(0) }} className={`metric ${card.tone}`} style={{ textAlign: 'left', cursor: 'pointer', outline: status === card.status ? '2px solid #2f6fed' : 'none' }}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </button>
        ))}
      </div>
    ) : page === 'Drivers' ? (
      <div className="metric-strip">
        {[
          { label: 'All drivers', status: 'All', value: rows.length, tone: 'blue' },
          { label: 'On trip', status: 'On trip', value: rows.filter(r => r.status === 'On trip').length, tone: 'blue' },
          { label: 'Available', status: 'Available', value: rows.filter(r => r.status === 'Available').length, tone: 'green' },
          { label: 'Off duty', status: 'Off duty', value: rows.filter(r => r.status === 'Off duty').length, tone: 'slate' },
          { label: 'License expiring', status: 'License expiring', value: rows.filter(r => Number(r.licenseDaysLeft ?? 999) <= 30).length, tone: 'amber' },
        ].map(card => (
          <button key={card.status} type="button" onClick={() => { setStatus(card.status); setPageIndex(0) }} className={`metric ${card.tone}`} style={{ textAlign: 'left', cursor: 'pointer', outline: status === card.status ? '2px solid #2f6fed' : 'none' }}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </button>
        ))}
      </div>
    ) : page === 'Fuel' ? (
      <div className="metric-strip">
        <div className="metric blue"><span>Fuel spend</span><strong>{peso(rows.reduce((s, r) => s + num(r.amount), 0))}</strong><small style={{ color: '#16a34a' }}>↘ 6% vs last month</small></div>
        <div className="metric green"><span>Fleet efficiency</span><strong>3.9 km/L</strong><small>Avg across {rows.length} refuels</small></div>
        <div className="metric slate"><span>Cost per km</span><strong>₱16.70</strong><small>Fuel only</small></div>
        <div className="metric amber"><span>Average price</span><strong>₱65.00</strong><small>Per liter</small></div>
      </div>
    ) : page === 'Maintenance' ? (
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginBottom: 8 }}>DUE SOON</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
          <div style={{ padding: '12px 14px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontSize: 13.5, color: '#334155' }}>⚠ <strong>VAN-002</strong> service in 950 km</div>
          <div style={{ padding: '12px 14px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', fontSize: 13.5, color: '#334155' }}>📅 <strong>VAN-001</strong> registration in 12 days</div>
          <div style={{ padding: '12px 14px', borderRadius: 12, border: '1px solid #fecaca', background: '#fff', fontSize: 13.5, color: '#991b1b' }}>⏰ <strong>TRK-002</strong> alignment unscheduled</div>
        </div>
      </div>
    ) : (
      <div className="metric-strip">
        {getMetrics(page, rows).map(metric => <div className={`metric ${metric.tone}`} key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.hint}</small></div>)}
      </div>
    )}

    <section className="panel records">
      <div className="records-toolbar">
        {options
          ? <div className="segmented" role="tablist" aria-label="Filter by status">
            {['All', ...options].map(option => <button key={option} role="tab" aria-selected={status === option} className={status === option ? 'on' : ''} onClick={() => { setStatus(option); setPageIndex(0) }}>
              {option}<em>{option === 'All' ? rows.length : rows.filter(row => row.status === option).length}</em>
            </button>)}
          </div>
          : <div className="records-count"><strong>{filtered.length}</strong> {filtered.length === 1 ? 'entry' : 'entries'}</div>}
        <div className="records-actions">
          <label className="search-field"><Icon name="search" size={17} /><input value={search} onChange={event => { setSearch(event.target.value); setPageIndex(0) }} placeholder={`Search ${page.toLowerCase()}`} /></label>
          {page === 'Vehicles' && (
            <>
              <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPageIndex(0) }} aria-label="Filter by vehicle type" style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #d7e0ec', background: '#fff', fontSize: 13, color: '#1e293b' }}>
                <option value="All">Type: All</option>
                <option value="Truck">Truck</option>
                <option value="Van">Van</option>
                <option value="Pickup">Pickup</option>
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value as 'attention' | 'unit')} aria-label="Sort vehicles" style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #d7e0ec', background: '#fff', fontSize: 13, color: '#1e293b' }}>
                <option value="attention">Needs attention first</option>
                <option value="unit">Unit A–Z</option>
              </select>
            </>
          )}
          {supportsGrid && <div className="view-toggle" aria-label="Change view">
            <button aria-pressed={view === 'grid'} title="Card view" onClick={() => setView('grid')}><Icon name="grid" size={16} /></button>
            <button aria-pressed={view === 'table'} title="Table view" onClick={() => setView('table')}><Icon name="list" size={16} /></button>
          </div>}
          <button className="primary-button" onClick={onAdd}><Icon name="plus" size={17} />Add {singular[page]}</button>
        </div>
      </div>

      {visible.length === 0
        ? <div className="empty-state"><i><Icon name="search" size={20} /></i><h3>No {page.toLowerCase()} found</h3><p>Try a different search term or status filter.</p><button className="secondary-button" onClick={clearFilters}>Clear filters</button></div>
        : supportsGrid && view === 'grid'
          ? <div className="record-grid">
            {visible.map(row => {
              const vehicleImg = page === 'Vehicles'
                ? (String(row.photo || '') || (String(row.type).toLowerCase().includes('van') ? '/vehicles/van.jpg' : String(row.type).toLowerCase().includes('truck') || String(row.type).toLowerCase().includes('mover') ? '/vehicles/truck.jpg' : ''))
                : '';
              return (
                <article className="record-card" key={row.id} onClick={() => { if (page === 'Vehicles') onEdit(row) }} style={page === 'Vehicles' ? { padding: 0, overflow: 'visible', cursor: 'pointer', borderColor: row.status === 'In repair' ? '#f59e0b' : undefined } : page === 'Drivers' && Number(row.licenseDaysLeft ?? 999) <= 30 ? { borderColor: '#f59e0b' } : undefined}>
                  {page === 'Vehicles' ? (
                    <>
                      <div style={{ position: 'relative', height: 112, background: '#f5f7fa', borderTopLeftRadius: 15, borderTopRightRadius: 15, overflow: 'hidden', borderBottom: vehicleImg ? '1px solid #e6ecf5' : '1px dashed #d3dce8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {vehicleImg ? (
                          <img src={vehicleImg} alt={`${row.unit}, ${row.type}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    ) : (
                          <button type="button" onClick={e => { e.stopPropagation(); onEdit(row) }} style={{ border: 0, background: 'transparent', color: '#475569', display: 'grid', placeItems: 'center', gap: 4, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
                            <Icon name="truck" size={22} />
                            <span>Add photo</span>
                          </button>
                        )}
                        <div style={{ position: 'absolute', top: 10, left: 10 }}><Badge value={String(row.status)} /></div>
                        <div style={{ position: 'absolute', top: 10, right: 10 }} onClick={e => e.stopPropagation()}>
                          <button type="button" aria-label="Vehicle actions" onClick={() => setOpenMenuId(openMenuId === Number(row.id) ? null : Number(row.id))} style={{ width: 30, height: 30, borderRadius: 999, border: '1px solid #e2e8f0', background: 'rgba(255,255,255,0.92)', color: '#334155', fontWeight: 700, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>⋯</button>
                          {openMenuId === Number(row.id) && (
                            <div style={{ position: 'absolute', right: 0, top: 34, width: 140, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 10px 25px rgba(15,23,42,0.12)', padding: 4, zIndex: 20, display: 'grid', gap: 2 }}>
                              <button type="button" onClick={() => { setOpenMenuId(null); onEdit(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#1e293b' }}>Edit</button>
                              {onDuplicate && <button type="button" onClick={() => { setOpenMenuId(null); onDuplicate(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#1e293b' }}>Duplicate</button>}
                              <button type="button" onClick={() => { setOpenMenuId(null); onDelete(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#dc2626', fontWeight: 600 }}>Delete</button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ padding: '14px 16px 16px', display: 'grid', gap: 10 }}>
                        <div>
                          <h3>{row.unit}</h3>
                          <p style={{ color: '#475569' }}>{row.type}</p>
                        </div>
                        <dl>
                          <div><dt style={{ color: '#334155', textTransform: 'none' }}>Plate</dt><dd>{row.plate}</dd></div>
                          <div><dt style={{ color: '#334155', textTransform: 'none' }}>Driver</dt><dd>{(!row.driver || row.driver === 'Unassigned') && row.status === 'Available' ? <span style={{ color: '#64748b' }}>Unassigned · <button type="button" onClick={e => { e.stopPropagation(); onEdit(row) }} style={{ border: 0, background: 'transparent', color: '#2f6fed', fontWeight: 600, padding: 0, cursor: 'pointer', fontSize: 'inherit' }}>Assign</button></span> : (row.driver ?? 'Unassigned')}</dd></div>
                          <div><dt style={{ color: '#334155', textTransform: 'none' }}>{row.status === 'In repair' ? 'Back in service' : 'Next service'}</dt><dd style={(() => { const s = String(row.nextService ?? ''); const m = s.match(/in\s+([\d,]+)\s*km/i); const km = m ? Number(m[1].replace(/,/g, '')) : null; if (s.toLowerCase().includes('overdue')) return { color: '#dc2626', fontWeight: 600 }; if (km !== null && km < 1000) return { color: '#d97706', fontWeight: 600 }; return undefined; })()}>{row.nextService ?? '—'}</dd></div>
                          <div><dt style={{ color: '#334155', textTransform: 'none' }}>Odometer</dt><dd>{row.odometer ?? '—'}</dd></div>
                        </dl>
                      </div>
                    </>
    ) : (
                    <>
                      <div className="record-card-top" style={{ alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {row.photo ? (
                            <img src={String(row.photo)} alt={String(row.name)} className="avatar-lg" style={{ objectFit: 'cover' }} />
    ) : (
                            <span className="avatar-lg" style={row.status === 'On trip' ? { background: '#e8f0fe', color: '#1d4ed8' } : row.status === 'Available' ? { background: '#e6f4ea', color: '#15803d' } : { background: '#f1f5f9', color: '#475569' }}>{initials(String(row.name))}</span>
                          )}
                          <div>
                            <h3 style={{ margin: 0 }}>{row.name}</h3>
                            <p style={{ margin: 0, color: '#475569', fontSize: 12.5 }}>License {String(row.license ?? '').replace(/^(.{7}).*(.{3})$/, '$1••••$2')}</p>
                          </div>
                        </div>
                        <div style={{ position: 'relative' }} onClick={e => e.stopPropagation()}>
                          <button type="button" aria-label="Driver actions" onClick={() => setOpenMenuId(openMenuId === Number(row.id) ? null : Number(row.id))} style={{ width: 30, height: 30, borderRadius: 999, border: '1px solid #e2e8f0', background: '#fff', color: '#334155', fontWeight: 700, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>⋯</button>
                          {openMenuId === Number(row.id) && (
                            <div style={{ position: 'absolute', right: 0, top: 34, width: 140, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 10px 25px rgba(15,23,42,0.12)', padding: 4, zIndex: 20, display: 'grid', gap: 2 }}>
                              <button type="button" onClick={() => { setOpenMenuId(null); onEdit(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#1e293b' }}>Edit</button>
                              <button type="button" onClick={() => { setOpenMenuId(null); onDelete(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#dc2626', fontWeight: 600 }}>Delete</button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div><Badge value={String(row.status)} /></div>
                      <dl>
                        {row.status === 'Off duty' ? (
                          <>
                            <div><dt style={{ color: '#334155', textTransform: 'none' }}>Reason</dt><dd>{row.reason ?? 'Off duty'}</dd></div>
                            <div><dt style={{ color: '#334155', textTransform: 'none' }}>Back on</dt><dd>{row.returnDate ?? 'TBD'}</dd></div>
                          </>
    ) : (
                          <div><dt style={{ color: '#334155', textTransform: 'none' }}>Vehicle</dt><dd>{(!row.vehicle || row.vehicle === 'Unassigned') && row.status === 'Available' ? <span style={{ color: '#64748b' }}>Unassigned · <button type="button" onClick={e => { e.stopPropagation(); onEdit(row) }} style={{ border: 0, background: 'transparent', color: '#2f6fed', fontWeight: 600, padding: 0, cursor: 'pointer', fontSize: 'inherit' }}>Assign</button></span> : (row.vehicle ?? 'Unassigned')}</dd></div>
                        )}
                        <div><dt style={{ color: '#334155', textTransform: 'none' }}>License expires</dt><dd style={Number(row.licenseDaysLeft ?? 999) <= 0 ? { color: '#dc2626', fontWeight: 600 } : Number(row.licenseDaysLeft ?? 999) <= 30 ? { color: '#d97706', fontWeight: 600 } : undefined}>{row.licenseExpires ?? '—'}</dd></div>
                        {row.status !== 'Off duty' && <div><dt style={{ color: '#334155', textTransform: 'none' }}>Trips this month</dt><dd>{row.tripsMonth ?? 0}</dd></div>}
                        <div><dt style={{ color: '#334155', textTransform: 'none' }}>Contact</dt><dd><a href={`tel:${String(row.contact ?? '').replace(/\s+/g, '')}`} onClick={e => e.stopPropagation()} style={{ color: '#2f6fed', textDecoration: 'none', fontWeight: 500 }}>{row.contact}</a></dd></div>
                      </dl>
                    </>
                  )}
                </article>
              );
            })}
          </div>
          : page === 'Maintenance' ? <div className="table-wrap"><table>
            <thead><tr><th>Vehicle and service</th><th>Shop and dates</th><th className="num">Cost</th><th>Status</th><th className="num"></th></tr></thead>
            <tbody>{visible.map(row => <tr key={row.id} onClick={() => onEdit(row)} style={{ cursor: 'pointer' }}>
              <td>
                <strong style={{ display: 'block', color: '#0f172a' }}>{row.unit} · {row.description}</strong>
                <small style={{ color: '#64748b', fontSize: 12 }}>{row.serviceType ?? 'Preventive'} · {row.odometer ?? row.date}</small>
              </td>
              <td>
                <span style={{ display: 'block', color: '#0f172a', fontSize: 13.5 }}>{row.shop ?? 'AutoPro Service'}</span>
                <small style={{ color: '#64748b', fontSize: 12 }}>{row.datesNote ?? row.date}</small>
              </td>
              <td className="num">
                <strong style={{ display: 'block', color: '#0f172a' }}>{row.cost}</strong>
                <small style={{ color: '#64748b', fontSize: 12 }}>{row.costLabel ?? (row.status === 'Completed' ? 'Actual' : 'Estimate')}</small>
              </td>
              <td>
                <div style={{ display: 'grid', gap: 4, justifyItems: 'start' }}>
                  <Badge value={String(row.status)} />
                  {row.statusNote && <small style={{ fontSize: 12, fontWeight: row.status === 'Waiting' ? 600 : 400, color: row.status === 'Waiting' ? '#dc2626' : '#64748b' }}>{row.statusNote}</small>}
                </div>
              </td>
              <td className="num" onClick={e => e.stopPropagation()} style={{ position: 'relative' }}>
                <button type="button" aria-label="Maintenance actions" onClick={() => setOpenMenuId(openMenuId === Number(row.id) ? null : Number(row.id))} style={{ width: 30, height: 30, borderRadius: 999, border: '1px solid #e2e8f0', background: '#fff', color: '#334155', fontWeight: 700, cursor: 'pointer', display: 'inline-grid', placeItems: 'center' }}>⋯</button>
                {openMenuId === Number(row.id) && (
                  <div style={{ position: 'absolute', right: 8, top: 40, width: 145, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 10px 25px rgba(15,23,42,0.12)', padding: 4, zIndex: 20, display: 'grid', gap: 2, textAlign: 'left' }}>
                    <button type="button" onClick={() => { setOpenMenuId(null); onEdit(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#1e293b' }}>{row.status === 'Waiting' ? 'Schedule / Assign' : row.status === 'In the shop' ? 'Complete job' : 'View'}</button>
                    {row.status !== 'Completed' && <button type="button" onClick={() => { setOpenMenuId(null); onDelete(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#dc2626', fontWeight: 600 }}>Delete</button>}
                  </div>
                )}
              </td>
            </tr>)}</tbody>
          </table></div>
          : page === 'Trips' ? <div className="table-wrap"><table>
            <thead><tr><th>Trip and route</th><th>Vehicle and driver</th><th>Schedule</th><th>Status</th><th className="num"></th></tr></thead>
            <tbody>{visible.map(row => <tr key={row.id} onClick={() => onEdit(row)} style={{ cursor: 'pointer' }}>
              <td>
                <strong style={{ display: 'block', color: '#0f172a' }}>{row.tripId ?? `TRP-0${row.id}`}</strong>
                <span style={{ display: 'block', fontSize: 13, color: '#334155' }}>{row.origin ?? 'Manila'} → {row.destination}</span>
                <small style={{ color: '#64748b', fontSize: 12 }}>{row.cargo}{row.weight ? ` · ${row.weight}` : ''}</small>
              </td>
              <td>
                <strong style={{ display: 'block', color: '#0f172a' }}>{row.unit}</strong>
                <span style={{ fontSize: 13, color: '#475569' }}>{row.driver}</span>
              </td>
              <td>
                <span style={{ display: 'block', color: '#0f172a', fontSize: 13.5 }}>{row.schedule ?? row.date}</span>
                <small style={{ fontSize: 12, color: row.status === 'On the road' && row.attention ? '#b45309' : row.status === 'Scheduled' && row.attention ? '#dc2626' : '#64748b', fontWeight: row.attention ? 500 : 400 }}>{row.eta ?? '—'}</small>
              </td>
              <td>
                <div style={{ display: 'grid', gap: 5, justifyItems: 'start' }}>
                  <Badge value={String(row.status)} />
                  {row.status === 'On the road' && (
                    <div style={{ width: 120, height: 4, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
                      <div style={{ width: `${Number(row.progress ?? 60)}%`, height: '100%', background: '#2f6fed' }} />
                    </div>
                  )}
                  {row.attention && (
                    <small style={{ fontSize: 12, fontWeight: 600, color: row.status === 'Scheduled' ? '#dc2626' : '#b45309' }}>{row.attention}</small>
                  )}
                </div>
              </td>
              <td className="num" onClick={e => e.stopPropagation()} style={{ position: 'relative' }}>
                <button type="button" aria-label="Trip actions" onClick={() => setOpenMenuId(openMenuId === Number(row.id) ? null : Number(row.id))} style={{ width: 30, height: 30, borderRadius: 999, border: '1px solid #e2e8f0', background: '#fff', color: '#334155', fontWeight: 700, cursor: 'pointer', display: 'inline-grid', placeItems: 'center' }}>⋯</button>
                {openMenuId === Number(row.id) && (
                  <div style={{ position: 'absolute', right: 8, top: 40, width: 150, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 10px 25px rgba(15,23,42,0.12)', padding: 4, zIndex: 20, display: 'grid', gap: 2, textAlign: 'left' }}>
                    <button type="button" onClick={() => { setOpenMenuId(null); onEdit(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#1e293b' }}>View details</button>
                    {onDuplicate && <button type="button" onClick={() => { setOpenMenuId(null); onDuplicate(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#1e293b' }}>Duplicate</button>}
                  </div>
                )}
              </td>
            </tr>)}</tbody>
          </table></div>
          : page === 'Fuel' ? <div className="table-wrap"><table>
            <thead><tr><th>Date</th><th>Vehicle and driver</th><th>Station and fuel</th><th className="num">Liters at price</th><th className="num">Efficiency</th><th className="num"></th></tr></thead>
            <tbody>{visible.map(row => <tr key={row.id}>
              <td style={{ color: '#475569' }}>{row.date}</td>
              <td>
                <strong style={{ display: 'block', color: '#0f172a' }}>{row.unit}</strong>
                <span style={{ fontSize: 13, color: '#475569' }}>{row.driver ?? 'Unassigned'}</span>
              </td>
              <td>
                <span style={{ display: 'block', color: '#0f172a', fontWeight: 500 }}>{row.station ?? 'Petron'}</span>
                <small style={{ color: '#64748b', fontSize: 12 }}>{row.fuelType ?? 'Diesel'}</small>
              </td>
              <td className="num">
                <strong style={{ display: 'block', color: '#0f172a' }}>{row.amount}</strong>
                <small style={{ color: '#64748b', fontSize: 12 }}>{row.liters} at {row.pricePerLiter ?? '₱65.00'}</small>
              </td>
              <td className="num">
                <div style={{ display: 'inline-grid', justifyItems: 'end', gap: 3 }}>
                  <strong style={{ color: row.lowEfficiency ? '#b45309' : '#0f172a' }}>{row.efficiency ?? '—'}</strong>
                  {row.lowEfficiency && <span style={{ fontSize: 11, fontWeight: 700, padding: '1px 7px', borderRadius: 999, background: '#fef3c7', color: '#92400e' }}>Low</span>}
                </div>
              </td>
              <td className="num" style={{ position: 'relative' }}>
                <button type="button" aria-label="Fuel actions" onClick={() => setOpenMenuId(openMenuId === Number(row.id) ? null : Number(row.id))} style={{ width: 30, height: 30, borderRadius: 999, border: '1px solid #e2e8f0', background: '#fff', color: '#334155', fontWeight: 700, cursor: 'pointer', display: 'inline-grid', placeItems: 'center' }}>⋯</button>
                {openMenuId === Number(row.id) && (
                  <div style={{ position: 'absolute', right: 8, top: 40, width: 130, background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, boxShadow: '0 10px 25px rgba(15,23,42,0.12)', padding: 4, zIndex: 20, display: 'grid', gap: 2, textAlign: 'left' }}>
                    <button type="button" onClick={() => { setOpenMenuId(null); onEdit(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#1e293b' }}>Edit</button>
                    <button type="button" onClick={() => { setOpenMenuId(null); onDelete(row) }} style={{ textAlign: 'left', padding: '7px 10px', borderRadius: 7, border: 0, background: 'transparent', fontSize: 13, cursor: 'pointer', color: '#dc2626', fontWeight: 600 }}>Delete</button>
                  </div>
                )}
              </td>
            </tr>)}
            <tr style={{ background: '#f8fafc', fontWeight: 700 }}>
              <td>Total</td>
              <td>{filtered.length} refuels</td>
              <td></td>
              <td className="num">{peso(filtered.reduce((s, r) => s + num(r.amount), 0))}</td>
              <td className="num">3.9 km/L</td>
              <td></td>
            </tr>
            </tbody>
          </table></div>
          : <div className="table-wrap"><table>
            <thead><tr>{columns.map(column => <th key={column.key} className={cellClass(column.key)}>{column.label}</th>)}<th className="num">Actions</th></tr></thead>
            <tbody>{visible.map(row => <tr key={row.id}>
              {columns.map(column => <td key={column.key} className={cellClass(column.key)}>{renderCell(column.key, row)}</td>)}
              <td><div className="actions">
                <button className="edit-action" title="Edit" aria-label="Edit record" onClick={() => onEdit(row)}><Icon name="edit" size={16} /></button>
                <button className="delete-action" title="Delete" aria-label="Delete record" onClick={() => onDelete(row)}><Icon name="trash" size={16} /></button>
              </div></td>
            </tr>)}</tbody>
          </table></div>}

      <footer className="pagination">
        <span>{filtered.length ? `Showing ${currentPage * pageSize + 1}–${Math.min(filtered.length, (currentPage + 1) * pageSize)} of ${filtered.length}` : 'No results'}</span>
        <div>
          <button disabled={currentPage === 0} onClick={() => setPageIndex(currentPage - 1)}>Previous</button>
          {Array.from({ length: pageCount }, (_, index) => <button key={index} className={index === currentPage ? 'active' : ''} onClick={() => setPageIndex(index)}>{index + 1}</button>)}
          <button disabled={currentPage >= pageCount - 1} onClick={() => setPageIndex(currentPage + 1)}>Next</button>
        </div>
      </footer>
    </section>
  </>
}

const fleetReport = [
  { unit: 'TRK-001', liters: 254.8, fuel: 16562, maintenance: 28800, other: 4750 },
  { unit: 'TRK-002', liters: 144.8, fuel: 9412, maintenance: 13000, other: 2400 },
  { unit: 'TRK-003', liters: 95.4, fuel: 6201, maintenance: 43500, other: 1100 },
  { unit: 'VAN-001', liters: 81.8, fuel: 5317, maintenance: 13000, other: 1300 },
  { unit: 'VAN-002', liters: 94.0, fuel: 6110, maintenance: 12000, other: 1850 },
]
const tripsByDriver = [
  { name: 'Miguel Santos', total: 12, completed: 11 },
  { name: 'Jose Ramirez', total: 9, completed: 8 },
  { name: 'Carlo Mendoza', total: 7, completed: 6 },
  { name: 'Ramon Villanueva', total: 6, completed: 6 },
  { name: 'Daniel Cruz', total: 3, completed: 3 },
]
const deliveryOutcomes = [
  { status: 'Delivered', count: 26, color: '#2ba875' },
  { status: 'Pending', count: 2, color: '#f0a34a' },
  { status: 'Failed', count: 1, color: '#dc515d' },
]

function Reports() {
  const [unit, setUnit] = useState('All vehicles')
  const [from, setFrom] = useState('2025-04-21')
  const [to, setTo] = useState('2025-06-20')
  const rows = unit === 'All vehicles' ? fleetReport : fleetReport.filter(row => row.unit === unit)
  const totals = rows.reduce((sum, row) => ({ fuel: sum.fuel + row.fuel, maintenance: sum.maintenance + row.maintenance, other: sum.other + row.other, liters: sum.liters + row.liters }), { fuel: 0, maintenance: 0, other: 0, liters: 0 })
  const grandTotal = totals.fuel + totals.maintenance + totals.other
  const maxVehicleTotal = Math.max(...fleetReport.map(row => row.fuel + row.maintenance + row.other))
  const deliveriesTotal = deliveryOutcomes.reduce((sum, item) => sum + item.count, 0)
  const tripsTotal = tripsByDriver.reduce((sum, driver) => sum + driver.total, 0)
  const tripsCompleted = tripsByDriver.reduce((sum, driver) => sum + driver.completed, 0)
  const maxTrips = Math.max(...tripsByDriver.map(driver => driver.total))
  let ringOffset = 0
  const ring = deliveryOutcomes.map(item => {
    const start = ringOffset
    ringOffset += (item.count / deliveriesTotal) * 100
    return `${item.color} ${start}% ${ringOffset}%`
  }).join(', ')

  const exportCsv = () => {
    const lines = [
      ['Unit', 'Liters', 'Fuel', 'Maintenance', 'Other expenses', 'Total'],
      ...rows.map(row => [row.unit, row.liters, row.fuel, row.maintenance, row.other, row.fuel + row.maintenance + row.other]),
    ]
    const url = URL.createObjectURL(new Blob([lines.map(line => line.join(',')).join('\n')], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `fleet-report-${from}-to-${to}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return <>
    <section className="panel report-filter">
      <label className="filter-item"><span>From</span><div><Icon name="calendar" size={16} /><input type="date" value={from} max={to} onChange={event => setFrom(event.target.value)} /></div></label>
      <label className="filter-item"><span>To</span><div><Icon name="calendar" size={16} /><input type="date" value={to} min={from} onChange={event => setTo(event.target.value)} /></div></label>
      <label className="filter-item"><span>Vehicle</span><select value={unit} onChange={event => setUnit(event.target.value)}>{['All vehicles', ...fleetReport.map(row => row.unit)].map(option => <option key={option}>{option}</option>)}</select></label>
      <div className="filter-actions">
        <button className="secondary-button" onClick={() => window.print()}>Print</button>
        <button className="primary-button" onClick={exportCsv}><Icon name="download" size={16} />Export CSV</button>
      </div>
    </section>

    <div className="kpi-grid">
      <article className="kpi"><div className="kpi-head"><span>Total operating cost</span><i className="kpi-icon blue"><Icon name="wallet" size={18} /></i></div><strong>{peso(grandTotal)}</strong><p>{rows.length} {rows.length === 1 ? 'vehicle' : 'vehicles'} in this period</p></article>
      <article className="kpi"><div className="kpi-head"><span>Fuel consumed</span><i className="kpi-icon green"><Icon name="fuel" size={18} /></i></div><strong>{totals.liters.toFixed(1)}<small>liters</small></strong><p>Average ₱{(totals.fuel / totals.liters).toFixed(2)} per liter</p></article>
      <article className="kpi"><div className="kpi-head"><span>Trips completed</span><i className="kpi-icon amber"><Icon name="route" size={18} /></i></div><strong>{tripsCompleted}<small>of {tripsTotal}</small></strong><p>{percent(tripsCompleted, tripsTotal)}% completion rate</p></article>
      <article className="kpi"><div className="kpi-head"><span>Delivery success</span><i className="kpi-icon slate"><Icon name="package" size={18} /></i></div><strong>{percent(deliveryOutcomes[0].count, deliveriesTotal)}%</strong><p>{deliveryOutcomes[0].count} of {deliveriesTotal} delivered</p></article>
    </div>

    <div className="dash-grid">
      <section className="panel">
        <header className="panel-heading">
          <div><h2>Cost per vehicle</h2><p>Where your operating budget is going</p></div>
          <div className="chart-legend"><span><i className="seg-fuel" />Fuel</span><span><i className="seg-maint" />Maintenance</span><span><i className="seg-other" />Other</span></div>
        </header>
        <ul className="cost-rows">
          {rows.map(row => {
            const total = row.fuel + row.maintenance + row.other
            return <li key={row.unit}>
              <span className="unit-chip"><Icon name="truck" size={14} />{row.unit}</span>
              <div className="cost-track"><div className="cost-fill" style={{ width: `${(total / maxVehicleTotal) * 100}%` }}>
                <i className="seg-fuel" style={{ flexGrow: row.fuel }} title={`Fuel ${peso(row.fuel)}`} />
                <i className="seg-maint" style={{ flexGrow: row.maintenance }} title={`Maintenance ${peso(row.maintenance)}`} />
                <i className="seg-other" style={{ flexGrow: row.other }} title={`Other ${peso(row.other)}`} />
              </div></div>
              <strong>{peso(total)}</strong>
            </li>
          })}
        </ul>
      </section>

      <section className="panel">
        <header className="panel-heading"><div><h2>Delivery outcomes</h2><p>{deliveriesTotal} deliveries in this period</p></div></header>
        <div className="outcome">
          <div className="outcome-ring" style={{ background: `conic-gradient(${ring})` }}><div><strong>{percent(deliveryOutcomes[0].count, deliveriesTotal)}%</strong><small>delivered</small></div></div>
          <ul className="outcome-legend">
            {deliveryOutcomes.map(item => <li key={item.status}><i style={{ background: item.color }} />{item.status}<strong>{item.count}</strong><small>{percent(item.count, deliveriesTotal)}%</small></li>)}
          </ul>
        </div>
      </section>
    </div>

    <div className="report-split">
      <section className="panel records">
        <header className="panel-heading"><div><h2>Fuel consumption</h2><p>Liters, spend, and average price by vehicle</p></div></header>
        <div className="table-wrap"><table>
          <thead><tr><th>Unit</th><th className="num">Liters</th><th className="num">Amount</th><th className="num">Avg / liter</th></tr></thead>
          <tbody>{rows.map(row => <tr key={row.unit}><td>{renderCell('unit', row)}</td><td className="num">{row.liters.toFixed(1)} L</td><td className="num">{peso(row.fuel)}</td><td className="num">₱{(row.fuel / row.liters).toFixed(2)}</td></tr>)}</tbody>
        </table></div>
      </section>

      <section className="panel">
        <header className="panel-heading"><div><h2>Trips per driver</h2><p>Completed trips out of all assigned trips</p></div></header>
        <ul className="driver-bars">
          {tripsByDriver.map(driver => <li key={driver.name}>
            <span className="person"><i>{initials(driver.name)}</i>{driver.name}</span>
            <div className="driver-track"><i style={{ width: `${(driver.total / maxTrips) * 100}%` }}><b style={{ width: `${percent(driver.completed, driver.total)}%` }} /></i></div>
            <small>{driver.completed}/{driver.total}</small>
          </li>)}
        </ul>
      </section>
    </div>
  </>
}

function RecordModal({ page, row, drivers = [], vehicles = [], onClose, onSave, onDelete }: { page: Page; row?: Row | null; drivers?: Row[]; vehicles?: Row[]; onClose: () => void; onSave: (row: Row) => boolean; onDelete?: (row: Row) => void }) {
  const [submitting, setSubmitting] = useState(false)
  const [vehiclePhoto, setVehiclePhoto] = useState(String(row?.photo ?? ''))
  const [dragOver, setDragOver] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [formError, setFormError] = useState('')
  const [vehicleStatus, setVehicleStatus] = useState(String(row?.status ?? (page === 'Vehicles' ? 'Available' : 'Active')))
  const [driverStatus, setDriverStatus] = useState(String(row?.status === 'Off duty' || row?.status === 'Inactive' ? 'Inactive' : 'Active'))
  const [tripStatus, setTripStatus] = useState(String(row?.status ?? 'Scheduled'))
  const [tripUnlocked, setTripUnlocked] = useState(false)
  const [fuelLiters, setFuelLiters] = useState(String(row?.liters ?? '82.5').replace(/[^0-9.]/g, ''))
  const [fuelPrice, setFuelPrice] = useState(String(row?.pricePerLiter ?? '65.10').replace(/[^0-9.]/g, ''))
  const [fuelFullTank, setFuelFullTank] = useState(true)
  const [maintStatus, setMaintStatus] = useState(String(row?.status ?? 'Waiting'))
  const fuelTotal = (Number(fuelLiters) || 0) * (Number(fuelPrice) || 0)
  const handleClose = () => {
    if (dirty && !window.confirm('You have unsaved changes. Discard them?')) return
    onClose()
  }
  const handlePhotoFile = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxW = 800
        const scale = img.width > maxW ? maxW / img.width : 1
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          setVehiclePhoto(canvas.toDataURL('image/jpeg', 0.85))
        } else {
          setVehiclePhoto(String(reader.result))
        }
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  }
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return
    const data = new FormData(event.currentTarget)
    if (page === 'Vehicles') {
      const plate = String(data.get('secondary') ?? '').trim()
      const duplicate = vehicles.find(v => v.id !== row?.id && String(v.plate).toLowerCase() === plate.toLowerCase())
      if (duplicate) {
        setFormError(`Plate number is already used by ${duplicate.unit}.`)
        return
      }
    }
    setFormError('')
    setSubmitting(true)
    const base: Row = { ...row, id: row?.id ?? Date.now(), date: 'Jun 20, 2025', unit: data.get('unit') as string || 'TRK-001' }
    if (page === 'Vehicles') Object.assign(base, {
      unit: data.get('unit'),
      plate: data.get('secondary'),
      type: data.get('type'),
      makeModelYear: data.get('makeModelYear'),
      driver: data.get('driver'),
      odometer: data.get('odometer'),
      status: vehicleStatus,
      nextService: vehicleStatus === 'In repair' ? (data.get('backInService') || row?.nextService || 'TBD') : (data.get('nextService') || row?.nextService || 'in 2,000 km'),
      repairNotes: data.get('repairNotes'),
      registrationExpires: data.get('registrationExpires'),
      photo: vehiclePhoto,
    })
    else if (page === 'Drivers') Object.assign(base, {
      name: data.get('unit'),
      contact: data.get('secondary'),
      email: data.get('driverEmail'),
      hireDate: data.get('hireDate'),
      license: data.get('licenseNumber'),
      licenseExpires: data.get('licenseExpires') || row?.licenseExpires || 'Dec 2026',
      licenseClass: data.get('licenseClass'),
      restrictions: data.get('restrictions'),
      vehicle: data.get('assignedVehicle'),
      status: driverStatus === 'Inactive' ? 'Off duty' : (row?.status === 'On trip' ? 'On trip' : 'Available'),
      reason: data.get('inactiveReason'),
      returnDate: data.get('returnDate'),
      emergencyName: data.get('emergencyName'),
      emergencyPhone: data.get('emergencyPhone'),
      notes: data.get('driverNotes'),
      photo: vehiclePhoto,
    })
    else if (page === 'Trips') Object.assign(base, {
      tripId: row?.tripId ?? `TRP-0${Math.floor(110 + Math.random() * 89)}`,
      origin: data.get('origin'),
      destination: data.get('destination'),
      cargo: data.get('cargo'),
      weight: data.get('weight'),
      unit: data.get('tripVehicle'),
      driver: data.get('tripDriver'),
      schedule: data.get('plannedDeparture') || row?.schedule || 'Jun 20, 8:00 AM',
      eta: tripStatus === 'Completed' ? (data.get('actualArrival') || 'Completed') : (data.get('expectedArrival') || row?.eta || 'TBD'),
      customer: data.get('customer'),
      receipt: data.get('referenceNumber'),
      notes: data.get('tripNotes'),
      status: tripStatus,
    })
    else if (page === 'Fuel') Object.assign(base, {
      unit: data.get('fuelVehicle'),
      driver: data.get('fuelDriver'),
      tripId: data.get('fuelTrip'),
      date: data.get('fuelDate') || row?.date || 'Jun 20, 2025',
      fuelType: data.get('fuelType'),
      station: data.get('station'),
      receipt: data.get('fuelReceipt'),
      liters: `${(Number(fuelLiters) || 0).toFixed(1)} L`,
      pricePerLiter: `₱${(Number(fuelPrice) || 0).toFixed(2)}`,
      amount: `₱${fuelTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      odometer: data.get('fuelOdometer'),
      efficiency: row?.efficiency ?? '3.8 km/L',
      photo: vehiclePhoto,
    })
    else if (page === 'Maintenance') Object.assign(base, {
      unit: data.get('maintVehicle'),
      serviceType: data.get('serviceType'),
      description: data.get('whatsBeingDone'),
      shop: data.get('shop'),
      odometer: data.get('maintOdometer') ? `at ${data.get('maintOdometer')} km` : row?.odometer,
      status: maintStatus,
      cost: maintStatus === 'Completed' ? `₱${Number(data.get('actualCost') || 0).toLocaleString('en-US')}` : `₱${Number(data.get('estimatedCost') || 0).toLocaleString('en-US')}`,
      costLabel: maintStatus === 'Completed' ? 'Actual' : 'Estimate',
      datesNote: maintStatus === 'Completed' ? `Done ${data.get('completedOn') || 'Jun 20'}${data.get('nextServiceDue') ? ` · next ${data.get('nextServiceDue')}` : ''}` : maintStatus === 'In the shop' ? `In since ${data.get('dateIn') || 'Jun 17'} · back ${data.get('expectedBack') || 'TBD'}` : 'Not scheduled',
      notes: data.get('maintNotes'),
      photo: vehiclePhoto,
    })
    else Object.assign(base, { description: data.get('description'), destination: data.get('description'), customer: data.get('description'), cargo: 'General cargo', amount: '₱1,250.00', cost: '₱1,250.00', liters: '42.00 L', driver: 'Miguel Santos', receipt: 'DR-2025-1050', status: data.get('status') })
    if (!onSave(base)) setSubmitting(false)
  }
  const primary = page === 'Drivers' ? row?.name : row?.unit
  const secondary = page === 'Vehicles' ? row?.plate : page === 'Drivers' ? row?.contact : row?.receipt
  const description = row?.description ?? row?.type ?? row?.destination ?? row?.customer ?? ''
  return <div className="modal-backdrop" onMouseDown={handleClose}><div className="modal-card" style={(page === 'Vehicles' || page === 'Drivers' || page === 'Trips' || page === 'Fuel' || page === 'Maintenance') ? { maxWidth: 640, maxHeight: '90vh', overflowY: 'auto' } : undefined} onMouseDown={e => e.stopPropagation()}><div className="modal-head"><div><h2>{row ? 'Edit' : 'Add'} {page === 'Maintenance' ? 'service record' : page === 'Fuel' ? 'fuel log' : page.slice(0, -1).toLowerCase()}</h2><p>{page === 'Maintenance' && row ? `${row.unit} · ${row.description} · opened ${row.date}` : (page === 'Vehicles' || page === 'Drivers' || page === 'Trips' || page === 'Fuel') && row ? `${page === 'Drivers' ? row.name : page === 'Trips' ? (row.tripId ?? row.unit) : row.unit} · ${page === 'Fuel' ? `${row.date} · ` : ''}last updated ${row.date ?? 'Jun 20, 2025'}` : row ? 'Update the record details and save your changes.' : 'Enter the details below to create a new record.'}</p></div><button onClick={handleClose} aria-label="Close modal"><Icon name="close" size={19} /></button></div><form onChange={() => setDirty(true)} onSubmit={submit}>
    {page === 'Vehicles' ? (
      <div style={{ display: 'grid', gap: 14, padding: '18px 24px 0' }}>
        <label
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); setDirty(true); handlePhotoFile(e.dataTransfer.files?.[0]) }}
          style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 12, border: dragOver ? '2px dashed #2f6fed' : '1.5px dashed #cbd5e1', background: dragOver ? '#f0f6ff' : '#f8fafc', cursor: 'pointer' }}
        >
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { setDirty(true); handlePhotoFile(e.target.files?.[0]) }} />
          {vehiclePhoto ? (
            <>
              <img src={vehiclePhoto} alt="Vehicle preview" style={{ width: 96, height: 60, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: '#0f172a' }}>Vehicle photo {!row && <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: '#e0edff', color: '#1d4ed8' }}>New</span>}</strong>
                <span style={{ fontSize: 12, color: '#475569' }}>Drag a new image or click to replace</span>
              </div>
              <button type="button" onClick={e => { e.preventDefault(); e.stopPropagation(); setDirty(true); setVehiclePhoto('') }} className="secondary-button" style={{ padding: '6px 10px', fontSize: 12 }}>Remove</button>
            </>
    ) : (
            <>
              <div style={{ width: 72, height: 56, borderRadius: 8, border: '1px dashed #cbd5e1', background: '#fff', display: 'grid', placeItems: 'center', color: '#64748b' }}><Icon name="truck" size={20} /></div>
              <div>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: '#0f172a' }}>Vehicle photo {!row && <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: '#e0edff', color: '#1d4ed8' }}>New</span>}</strong>
                <span style={{ fontSize: 12, color: '#475569' }}>Drag &amp; drop or click to upload JPG/PNG (resized to 800px)</span>
              </div>
            </>
          )}
        </label>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>BASIC INFO</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Unit number <b style={{ color: '#c62828' }}>*</b></span><input name="unit" required defaultValue={String(primary ?? '')} placeholder="e.g. TRK-004" /></label>
          <label><span>Plate number <b style={{ color: '#c62828' }}>*</b></span><input name="secondary" required defaultValue={String(secondary ?? '')} onChange={() => setFormError('')} placeholder="e.g. NAE-6204" /></label>
          <label><span>Vehicle type <b style={{ color: '#c62828' }}>*</b></span>
            <select name="type" defaultValue={String(row?.type ?? '10-Wheeler Truck')}>
              <option>10-Wheeler Truck</option>
              <option>6-Wheeler Truck</option>
              <option>Prime Mover</option>
              <option>Panel Van</option>
              <option>Refrigerated Van</option>
              <option>Pickup Truck</option>
            </select>
          </label>
          <label><span>Make, model, and year</span><input name="makeModelYear" defaultValue={String(row?.makeModelYear ?? '')} placeholder="e.g. Isuzu Giga, 2021" /></label>
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>ASSIGNMENT AND USAGE</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Assigned driver</span>
            <select name="driver" defaultValue={String(row?.driver ?? 'Unassigned')}>
              <option value="Unassigned">Unassigned</option>
              {drivers.map(d => <option key={d.id} value={String(d.name)}>{d.name}</option>)}
            </select>
          </label>
          <label><span>Odometer (km)</span><input name="odometer" defaultValue={String(row?.odometer ?? '')} placeholder="e.g. 84,210 km" /></label>
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>STATUS</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Status <b style={{ color: '#c62828' }}>*</b></span>
            <select name="status" value={vehicleStatus} onChange={e => setVehicleStatus(e.target.value)}>
              <option>Available</option>
              <option>On trip</option>
              <option>In repair</option>
              <option>Inactive</option>
            </select>
          </label>
          {vehicleStatus === 'In repair' && (
            <label><span>Expected back in service</span><input name="backInService" type="date" defaultValue="2025-06-24" /></label>
          )}
          {vehicleStatus === 'In repair' && (
            <label className="wide"><span>Repair notes</span><input name="repairNotes" defaultValue={String(row?.repairNotes ?? '')} placeholder="What's being fixed and by which shop" /></label>
          )}
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>COMPLIANCE</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Registration expires</span><input name="registrationExpires" type="date" defaultValue={String(row?.registrationExpires ?? '2026-03-15')} /></label>
          <label><span>Next service due</span><input name="nextService" defaultValue={vehicleStatus === 'In repair' ? '' : String(row?.nextService ?? '')} placeholder="Date or km (e.g. in 1,200 km)" /></label>
        </div>

        {formError && <div style={{ color: '#c62828', fontSize: 13, fontWeight: 600 }}>{formError}</div>}
        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          {row && onDelete ? (
            <button type="button" onClick={() => { onClose(); onDelete(row) }} style={{ border: 0, background: 'transparent', color: '#dc2626', fontWeight: 600, fontSize: 13.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Icon name="trash" size={15} /> Delete vehicle
            </button>
          ) : <span />}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary-button" onClick={handleClose}>Cancel</button>
            <button className="primary-button" disabled={submitting}><Icon name="check" size={16} />{submitting ? 'Saving…' : row ? 'Save changes' : 'Create vehicle'}</button>
          </div>
        </div>
      </div>
    ) : page === 'Drivers' ? (
      <div style={{ display: 'grid', gap: 14, padding: '18px 24px 0' }}>
        <label
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={e => { e.preventDefault(); setDragOver(false); setDirty(true); handlePhotoFile(e.dataTransfer.files?.[0]) }}
          style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 12, borderRadius: 12, border: dragOver ? '2px dashed #2f6fed' : '1.5px dashed #cbd5e1', background: dragOver ? '#f0f6ff' : '#f8fafc', cursor: 'pointer' }}
        >
          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => { setDirty(true); handlePhotoFile(e.target.files?.[0]) }} />
          {vehiclePhoto ? (
            <>
              <img src={vehiclePhoto} alt="Driver preview" style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 999, border: '1px solid #e2e8f0' }} />
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: 13.5, color: '#0f172a' }}>Photo</strong>
                <span style={{ fontSize: 12, color: '#475569' }}>Drag a new image or click to replace</span>
              </div>
              <button type="button" onClick={e => { e.preventDefault(); e.stopPropagation(); setDirty(true); setVehiclePhoto('') }} className="secondary-button" style={{ padding: '6px 10px', fontSize: 12 }}>Remove</button>
            </>
    ) : (
            <>
              <span className="avatar-lg">{initials(String(row?.name || 'DR'))}</span>
              <div>
                <strong style={{ display: 'block', fontSize: 13.5, color: '#0f172a' }}>Photo</strong>
                <span style={{ fontSize: 12, color: '#475569' }}>Optional. Initials show if no photo is added.</span>
              </div>
            </>
          )}
        </label>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>PERSONAL INFO</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Full name <b style={{ color: '#c62828' }}>*</b></span><input name="unit" required defaultValue={String(primary ?? '')} placeholder="Full name" /></label>
          <label><span>Phone number <b style={{ color: '#c62828' }}>*</b></span><input name="secondary" required defaultValue={String(secondary ?? '')} placeholder="0918 234 5678" /></label>
          <label><span>Email</span><input name="driverEmail" type="email" defaultValue={String(row?.email ?? '')} placeholder="name@company.com" /></label>
          <label><span>Hire date</span><input name="hireDate" type="date" defaultValue={String(row?.hireDate ?? '2023-03-12')} /></label>
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>LICENSE</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>License number <b style={{ color: '#c62828' }}>*</b></span><input name="licenseNumber" required defaultValue={String(row?.license ?? '')} placeholder="N02-18-234567" /></label>
          <label><span>License expires <b style={{ color: '#c62828' }}>*</b></span><input name="licenseExpires" type="date" required defaultValue="2025-07-08" /></label>
          <label><span>License class</span>
            <select name="licenseClass" defaultValue={String(row?.licenseClass ?? 'Professional')}>
              <option>Professional</option>
              <option>Non-Professional</option>
            </select>
          </label>
          <label><span>Restrictions</span>
            <select name="restrictions" defaultValue={String(row?.restrictions ?? '1, 2, 3')}>
              <option value="1, 2, 3">Codes 1, 2, 3</option>
              <option value="1, 2">Codes 1, 2</option>
              <option value="A, B, C">Codes A, B, C</option>
            </select>
          </label>
        </div>
        {row && Number(row.licenseDaysLeft ?? 999) <= 30 && (
          <div style={{ fontSize: 12.5, color: '#b45309', fontWeight: 500 }}>⚠ This license expires in {row.licenseDaysLeft} days.</div>
        )}

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>ASSIGNMENT AND STATUS</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Assigned vehicle</span>
            <select name="assignedVehicle" defaultValue={String(row?.vehicle ?? 'Unassigned')}>
              <option value="Unassigned">Unassigned</option>
              {vehicles.map(v => <option key={v.id} value={String(v.unit)}>{v.unit} ({v.type})</option>)}
            </select>
          </label>
          <label><span>Status <b style={{ color: '#c62828' }}>*</b></span>
            <select name="status" value={driverStatus} onChange={e => setDriverStatus(e.target.value)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
          {driverStatus === 'Inactive' && (
            <>
              <label><span>Reason</span>
                <select name="inactiveReason" defaultValue={String(row?.reason ?? 'On leave')}>
                  <option>On leave</option>
                  <option>Suspended</option>
                  <option>Resigned</option>
                </select>
              </label>
              <label><span>Return date</span><input name="returnDate" type="date" defaultValue="2025-06-30" /></label>
            </>
          )}
        </div>
        <small style={{ color: '#64748b', fontSize: 12 }}>On trip and Available are set automatically from trips. Choose Inactive for leave or suspension, then add a reason and return date.</small>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>EMERGENCY CONTACT</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Contact name</span><input name="emergencyName" defaultValue={String(row?.emergencyName ?? '')} placeholder="Full name" /></label>
          <label><span>Contact number</span><input name="emergencyPhone" defaultValue={String(row?.emergencyPhone ?? '')} placeholder="0917 000 0000" /></label>
          <label className="wide"><span>Notes</span><input name="driverNotes" defaultValue={String(row?.notes ?? '')} placeholder="Anything dispatchers should know" /></label>
        </div>

        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          {row && onDelete ? (
            <button type="button" onClick={() => {
              if (row.status === 'On trip' && !window.confirm(`${row.name} currently has an active trip. Are you sure you want to archive this driver?`)) return
              onClose();
              onDelete(row);
            }} style={{ border: 0, background: 'transparent', color: '#dc2626', fontWeight: 600, fontSize: 13.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Icon name="trash" size={15} /> Archive driver
            </button>
          ) : <span />}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary-button" onClick={handleClose}>Cancel</button>
            <button className="primary-button" disabled={submitting}><Icon name="check" size={16} />{submitting ? 'Saving…' : row ? 'Save changes' : 'Create driver'}</button>
          </div>
        </div>
      </div>
    ) : page === 'Trips' ? (
      <div style={{ display: 'grid', gap: 14, padding: '18px 24px 0' }}>
        {row?.status === 'Completed' && !tripUnlocked && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 10, background: '#f1f5f9', border: '1px solid #cbd5e1', fontSize: 13, color: '#334155' }}>
            <span>Completed trips lock route, vehicle, and driver.</span>
            <button type="button" onClick={() => setTripUnlocked(true)} className="secondary-button" style={{ padding: '5px 10px', fontSize: 12 }}>Reopen trip</button>
          </div>
        )}

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b' }}>VEHICLE AND DRIVER</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Vehicle <b style={{ color: '#c62828' }}>*</b></span>
            <select name="tripVehicle" required disabled={row?.status === 'Completed' && !tripUnlocked} defaultValue={String(row?.unit ?? '')}>
              <option value="">Select vehicle</option>
              {vehicles.filter(v => v.status !== 'In repair' && v.status !== 'Inactive').map(v => <option key={v.id} value={String(v.unit)}>{v.unit} · {v.type}</option>)}
            </select>
          </label>
          <label><span>Driver <b style={{ color: '#c62828' }}>*</b></span>
            <select name="tripDriver" required disabled={row?.status === 'Completed' && !tripUnlocked} defaultValue={String(row?.driver ?? '')}>
              <option value="">Select driver</option>
              {drivers.filter(d => d.status !== 'Off duty' && Number(d.licenseDaysLeft ?? 999) > 0).map(d => <option key={d.id} value={String(d.name)}>{d.name}</option>)}
            </select>
          </label>
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>ROUTE AND CARGO</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Origin <b style={{ color: '#c62828' }}>*</b></span><input name="origin" required disabled={row?.status === 'Completed' && !tripUnlocked} defaultValue={String(row?.origin ?? '')} placeholder="e.g. Quezon City" /></label>
          <label><span>Destination <b style={{ color: '#c62828' }}>*</b></span><input name="destination" required disabled={row?.status === 'Completed' && !tripUnlocked} defaultValue={String(row?.destination ?? '')} placeholder="e.g. Antipolo City" /></label>
          <label><span>Cargo <b style={{ color: '#c62828' }}>*</b></span><input name="cargo" required defaultValue={String(row?.cargo ?? '')} placeholder="e.g. Electronic parts" /></label>
          <label><span>Cargo weight</span><input name="weight" defaultValue={String(row?.weight ?? '')} placeholder="e.g. 1.2 t or 800 kg" /></label>
          <label><span>Customer</span><input name="customer" defaultValue={String(row?.customer ?? '')} placeholder="Company or consignee" /></label>
          <label><span>Reference number</span><input name="referenceNumber" defaultValue={String(row?.receipt ?? '')} placeholder="Delivery order or PO" /></label>
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>SCHEDULE</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Planned departure <b style={{ color: '#c62828' }}>*</b></span><input name="plannedDeparture" required defaultValue={String(row?.schedule ?? 'Jun 20, 8:00 AM')} placeholder="e.g. 06/14/2025, 8:00 AM" /></label>
          <label><span>Expected arrival <b style={{ color: '#c62828' }}>*</b></span><input name="expectedArrival" required defaultValue={String(row?.eta ?? '')} placeholder="e.g. 06/15/2025, 5:00 PM" /></label>
        </div>
        {row?.attention && (
          <div style={{ padding: '10px 14px', borderRadius: 10, background: '#fef3c7', border: '1px solid #fcd34d', color: '#92400e', fontSize: 13, fontWeight: 500 }}>
            ⚠ This trip is past its expected arrival. Update the schedule or mark it completed.
          </div>
        )}

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>STATUS</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Status <b style={{ color: '#c62828' }}>*</b></span>
            <select name="status" value={tripStatus} onChange={e => setTripStatus(e.target.value)}>
              <option>Scheduled</option>
              <option>On the road</option>
              <option>Completed</option>
            </select>
          </label>
          {tripStatus === 'Completed' && (
            <label><span>Actual arrival</span><input name="actualArrival" defaultValue={String(row?.eta ?? '')} placeholder="Date and time" /></label>
          )}
          <label className="wide"><span>Notes</span><input name="tripNotes" defaultValue={String(row?.notes ?? '')} placeholder="Delays, route changes, delivery remarks" /></label>
        </div>

        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          {row && tripStatus !== 'Cancelled' ? (
            <button type="button" onClick={() => {
              const reason = window.prompt('Reason for cancelling this trip:');
              if (!reason) return;
              onSave({ ...row, status: 'Cancelled', notes: reason });
            }} style={{ border: 0, background: 'transparent', color: '#dc2626', fontWeight: 600, fontSize: 13.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Cancel trip
            </button>
          ) : <span />}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary-button" onClick={handleClose}>Close</button>
            <button className="primary-button" disabled={submitting}><Icon name="check" size={16} />{submitting ? 'Saving…' : row ? 'Save changes' : 'Create trip'}</button>
          </div>
        </div>
      </div>
    ) : page === 'Maintenance' ? (
      <div style={{ display: 'grid', gap: 14, padding: '18px 24px 0' }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b' }}>SERVICE</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Vehicle <b style={{ color: '#c62828' }}>*</b></span>
            <select name="maintVehicle" required defaultValue={String(row?.unit ?? 'TRK-003')}>
              {vehicles.map(v => <option key={v.id} value={String(v.unit)}>{v.unit} · {v.type}</option>)}
            </select>
          </label>
          <label><span>Service type <b style={{ color: '#c62828' }}>*</b></span>
            <select name="serviceType" required defaultValue={String(row?.serviceType ?? 'Corrective')}>
              <option>Preventive</option>
              <option>Corrective</option>
              <option>Inspection</option>
              <option>Registration</option>
            </select>
          </label>
          <label className="wide"><span>What's being done <b style={{ color: '#c62828' }}>*</b></span><input name="whatsBeingDone" required defaultValue={String(row?.description ?? '')} placeholder="e.g. Transmission inspection and repair" /></label>
          <label><span>Shop or mechanic</span>
            <select name="shop" required={maintStatus === 'Scheduled'} defaultValue={String(row?.shop ?? 'AutoPro Service')}>
              <option>AutoPro Service</option>
              <option>Metro Fleet Care</option>
              <option>ColdChain Tech</option>
              <option>No shop assigned</option>
            </select>
          </label>
          <label><span>Odometer at service (km)</span><input name="maintOdometer" defaultValue={String(row?.odometer ?? '').replace(/[^0-9,]/g, '')} placeholder="e.g. 84,210" /></label>
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>STATUS AND SCHEDULE</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Status <b style={{ color: '#c62828' }}>*</b></span>
            <select name="status" value={maintStatus} onChange={e => setMaintStatus(e.target.value)}>
              <option>Waiting</option>
              <option>Scheduled</option>
              <option>In the shop</option>
              <option>Completed</option>
            </select>
          </label>
          <label><span>Date in {maintStatus === 'In the shop' || maintStatus === 'Scheduled' ? <b style={{ color: '#c62828' }}>*</b> : null}</span><input name="dateIn" type="date" required={maintStatus === 'In the shop' || maintStatus === 'Scheduled'} defaultValue="2025-06-17" /></label>
          <label><span>Expected back</span><input name="expectedBack" type="date" defaultValue="2025-06-24" /></label>
          <label><span>Completed on {maintStatus === 'Completed' ? <b style={{ color: '#c62828' }}>*</b> : null}</span><input name="completedOn" type="date" required={maintStatus === 'Completed'} disabled={maintStatus !== 'Completed'} /></label>
        </div>
        {maintStatus === 'In the shop' && (
          <div style={{ padding: '10px 14px', borderRadius: 10, background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e40af', fontSize: 13 }}>
            ⓘ While this record is In the shop, {row?.unit ?? 'the vehicle'} shows as Under repair and can't be assigned to new trips.
          </div>
        )}

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>COST</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Estimated cost (₱)</span><input name="estimatedCost" type="number" step="0.01" defaultValue={String(row?.cost ?? '28500').replace(/[^0-9.]/g, '')} /></label>
          <label><span>Actual cost (₱) {maintStatus === 'Completed' ? <b style={{ color: '#c62828' }}>*</b> : null}</span><input name="actualCost" type="number" step="0.01" required={maintStatus === 'Completed'} disabled={maintStatus !== 'Completed'} placeholder="Enter when completed" /></label>
        </div>

        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#64748b', marginTop: 4 }}>NEXT SERVICE AND DOCUMENTS</div>
        <div className="form-grid" style={{ padding: 0 }}>
          <label><span>Next service due</span><input name="nextServiceDue" placeholder="In km or by date" /><small style={{ color: '#64748b', fontSize: 11.5 }}>Feeds the Due soon strip</small></label>
          <label><span>Invoice or photos</span>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 10, border: '1px solid #d7e0ec', background: '#fff', cursor: 'pointer', fontSize: 13, color: '#475569' }}>
              <input type="file" accept="image/*,.pdf" style={{ display: 'none' }} onChange={e => { setDirty(true); handlePhotoFile(e.target.files?.[0]) }} />
              <span>📎 {vehiclePhoto ? 'File attached' : 'Attach file'}</span>
            </label>
            <small style={{ color: '#64748b', fontSize: 11.5 }}>Optional. PDF, JPG, or PNG</small>
          </label>
          <label className="wide"><span>Notes</span><input name="maintNotes" defaultValue={String(row?.notes ?? '')} placeholder="Parts replaced, warranty, follow-ups" /></label>
        </div>

        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          {row && maintStatus !== 'Completed' ? (
            <button type="button" onClick={() => {
              const reason = window.prompt('Reason for cancelling this job:');
              if (!reason) return;
              onSave({ ...row, status: 'Cancelled', notes: reason });
            }} style={{ border: 0, background: 'transparent', color: '#dc2626', fontWeight: 600, fontSize: 13.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              Cancel job
            </button>
          ) : <span />}
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="secondary-button" onClick={handleClose}>Close</button>
            <button className="primary-button" disabled={submitting}><Icon name="check" size={16} />{submitting ? 'Saving…' : row ? 'Save changes' : 'Create service record'}</button>
          </div>
        </div>
      </div>
    ) : (
      <>
        <div className="form-grid">
          <label><span>Unit number</span><input name="unit" required defaultValue={String(primary ?? '')} placeholder="e.g. TRK-004" /></label><label><span>Reference / Contact</span><input name="secondary" required defaultValue={String(secondary ?? '')} placeholder="Enter value" /></label><label className="wide"><span>Description</span><input name="description" required defaultValue={String(description)} placeholder="Enter record details" /></label><label><span>Status</span><select name="status" defaultValue={String(row?.status ?? 'Active')}><option>Active</option><option>Inactive</option><option>Under Repair</option><option>Pending</option><option>Ongoing</option><option>Completed</option><option>Delivered</option><option>Failed</option></select></label><label><span>Date</span><input type="date" defaultValue="2025-06-20" /></label>
        </div>
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={handleClose}>Cancel</button><button className="primary-button" disabled={submitting}><Icon name="check" size={16} />{submitting ? 'Saving…' : row ? 'Save changes' : 'Create record'}</button></div>
      </>
    )}
  </form></div></div>
}

function DeleteModal({ row, onClose, onConfirm }: { row: Row; onClose: () => void; onConfirm: () => void }) {
  const recordName = String(row.unit ?? row.name ?? row.description ?? 'this record')
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="delete-modal" onMouseDown={e => e.stopPropagation()}><div className="danger-icon"><Icon name="trash" size={23} /></div><h2>Delete record?</h2><p>You’re about to permanently delete <strong>{recordName}</strong>. This action cannot be undone.</p><div className="delete-modal-actions"><button className="secondary-button" onClick={onClose}>Keep record</button><button className="danger-button" onClick={onConfirm}><Icon name="trash" size={15} />Delete permanently</button></div></div></div>
}

function SettingsModal({ profile, onClose, onSave }: { profile: Profile; onClose: () => void; onSave: (profile: Profile) => void }) {
  const [photo, setPhoto] = useState(profile.photo)
  const [photoError, setPhotoError] = useState('')
  const uploadPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
      setPhotoError('Choose a JPG or PNG image smaller than 2MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => { setPhoto(String(reader.result)); setPhotoError('') }
    reader.readAsDataURL(file)
  }
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="settings-modal" onMouseDown={event => event.stopPropagation()}>
    <div className="modal-head"><div><span className="modal-kicker">ACCOUNT</span><h2>Profile settings</h2><p>Update your account details and notification preferences.</p></div><button onClick={onClose} aria-label="Close settings"><Icon name="close" size={19} /></button></div>
    <form onSubmit={event => { event.preventDefault(); const form = new FormData(event.currentTarget); onSave({ name: String(form.get('name')), email: String(form.get('email')), contact: String(form.get('contact')), notifications: form.get('notifications') === 'on', photo }) }}>
      <div className="settings-profile"><ProfileAvatar profile={{ ...profile, photo }} className="settings-avatar" /><div><strong>{profile.name}</strong><small>Administrator account</small>{photoError && <em className="photo-error">{photoError}</em>}</div><label className="secondary-button photo-button">Change photo<input type="file" accept="image/jpeg,image/png" onChange={uploadPhoto} /></label></div>
      <div className="form-grid">
        <label><span>Full name</span><input name="name" defaultValue={profile.name} required /></label>
        <label><span>Email address</span><input name="email" type="email" defaultValue={profile.email} required /></label>
        <label><span>Role</span><input defaultValue="Administrator" disabled /></label>
        <label><span>Contact number</span><input name="contact" defaultValue={profile.contact} /></label>
        <label className="wide settings-check"><input name="notifications" type="checkbox" defaultChecked={profile.notifications} /><span><strong>Email notifications</strong><small>Receive maintenance and delivery alerts by email.</small></span></label>
      </div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button"><Icon name="check" size={16} />Save changes</button></div>
    </form>
  </div></div>
}

function LogoutModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="delete-modal" onMouseDown={event => event.stopPropagation()}><div className="logout-icon"><Icon name="logout" size={23} /></div><h2>Sign out of FleetOps?</h2><p>Your current prototype data will remain available when you sign back in.</p><div className="delete-modal-actions"><button className="secondary-button" onClick={onClose}>Stay signed in</button><button className="danger-button" onClick={onConfirm}><Icon name="logout" size={15} />Sign out</button></div></div></div>
}

function HistoryModal({ entries, onClose, onClear }: { entries: HistoryEntry[]; onClose: () => void; onClear: () => void }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'All' | HistoryEntry['category']>('All')
  const [confirmClear, setConfirmClear] = useState(false)
  const visible = entries.filter(entry => (category === 'All' || entry.category === category) && `${entry.action} ${entry.detail}`.toLowerCase().includes(search.toLowerCase()))
  return <><div className="modal-backdrop" onMouseDown={onClose}><div className="history-modal" onMouseDown={event => event.stopPropagation()}>
    <div className="modal-head"><div><span className="modal-kicker">AUDIT TRAIL</span><h2>Activity history</h2><p>Review recent account and fleet-management actions.</p></div><button onClick={onClose} aria-label="Close history"><Icon name="close" size={19} /></button></div>
    <div className="history-tools"><label className="search-field"><Icon name="search" size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search history" /></label><select value={category} onChange={event => setCategory(event.target.value as typeof category)}><option>All</option><option>Data</option><option>Account</option><option>System</option></select></div>
    <div className="history-list">{visible.length ? visible.map(entry => <article key={entry.id}><i className={`history-symbol ${entry.category.toLowerCase()}`}><Icon name={entry.icon} size={17} /></i><div><strong>{entry.action}</strong><p>{entry.detail}</p><time>{new Date(entry.time).toLocaleString()}</time></div><span>{entry.category}</span></article>) : <div className="empty-state compact"><i><Icon name="history" size={20} /></i><h3>No activity found</h3><p>Try another search or category.</p></div>}</div>
    <div className="modal-actions"><button className="secondary-button" onClick={() => setConfirmClear(true)} disabled={!entries.length}>Clear history</button><button className="primary-button" onClick={onClose}>Done</button></div>
  </div></div>{confirmClear && <div className="modal-backdrop confirmation-layer" onMouseDown={() => setConfirmClear(false)}><div className="delete-modal" onMouseDown={event => event.stopPropagation()}><div className="danger-icon"><Icon name="history" size={23} /></div><h2>Clear all history?</h2><p>This will permanently remove every recorded account and fleet activity. This action cannot be undone.</p><div className="delete-modal-actions"><button className="secondary-button" onClick={() => setConfirmClear(false)}>Keep history</button><button className="danger-button" onClick={() => { onClear(); setConfirmClear(false) }}><Icon name="trash" size={15} />Clear permanently</button></div></div></div>}</>
}

function Toaster({ message, type, onClose }: { message: string; type: 'success' | 'error' | 'warning' | 'info'; onClose: () => void }) {
  const titles = { success: 'Success', error: 'Record deleted', warning: 'Check this record', info: 'Reminder' }
  const icons = { success: 'check', error: 'close', warning: 'alert', info: 'bell' }
  return <div className={`toast ${type}`} role="status"><div className="toast-icon"><Icon name={icons[type]} size={15} /></div><div><strong>{titles[type]}</strong><span>{message}</span></div><button onClick={onClose} aria-label="Dismiss notification"><Icon name="close" size={15} /></button><i className="toast-progress" /></div>
}

function duplicateMessage(page: ModuleName, candidate: Row, rows: Row[]): string {
  const clean = (value: string | number | undefined) => String(value ?? '').trim().toLowerCase()
  const same = (row: Row, keys: string[]) => keys.every(key => clean(row[key]) === clean(candidate[key]))
  const others = rows.filter(row => row.id !== candidate.id)
  if (page === 'Vehicles') {
    if (others.some(row => clean(row.unit) === clean(candidate.unit))) return `Unit number ${candidate.unit} already exists.`
    if (others.some(row => clean(row.plate) === clean(candidate.plate))) return `Plate number ${candidate.plate} is already assigned.`
  }
  if (page === 'Drivers') {
    if (others.some(row => clean(row.license) === clean(candidate.license))) return `License number ${candidate.license} already exists.`
    if (others.some(row => same(row, ['name', 'contact']))) return 'This driver and contact number are already registered.'
  }
  const keys: Partial<Record<ModuleName, string[]>> = {
    Trips: ['date', 'unit', 'driver', 'destination'],
    Fuel: ['date', 'unit', 'liters', 'amount'],
    Maintenance: ['date', 'unit', 'description'],
    Deliveries: ['receipt'],
    Expenses: ['date', 'unit', 'description', 'amount'],
  }
  const matchKeys = keys[page]
  if (matchKeys && others.some(row => same(row, matchKeys))) return `This ${singular[page]} appears to be a duplicate.`
  return ''
}

export default function App() {
  const [page, setPage] = useState<Page>('Dashboard')
  const [data, setData] = useState(initialData)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null)
  const [selectedRow, setSelectedRow] = useState<Row | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null)
  const [loggedIn, setLoggedIn] = useState(false)
  const [loginMode, setLoginMode] = useState<'signin' | 'signup' | 'forgot' | 'verify' | 'gmail'>('signin')
  const [pendingSignup, setPendingSignup] = useState<{ name: string; email: string; code: string } | null>(null)
  const [verifyCodeInput, setVerifyCodeInput] = useState('')
  const [verifyError, setVerifyError] = useState('')
  const [resetTarget, setResetTarget] = useState('')
  const [resetSent, setResetSent] = useState(false)
  const [gmailName, setGmailName] = useState('')
  const [gmailAddress, setGmailAddress] = useState('')
  const [gmailError, setGmailError] = useState('')
  const [signupError, setSignupError] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupConfirm, setSignupConfirm] = useState('')
  const [sendingEmail, setSendingEmail] = useState(false)
  const [emailError, setEmailError] = useState('')

  const sendEmailJS = async (templateId: string, templateParams: Record<string, string>) => {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: 'service_74h775b',
        template_id: templateId,
        user_id: 'SAz8D6WN9nwK3n4ki',
        template_params: templateParams
      })
    });
    if (!res.ok) throw new Error(await res.text());
  };
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning' | 'info' } | null>(null)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState(3)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [profile, setProfile] = useState<Profile>(() => { try { return { ...defaultProfile, ...JSON.parse(localStorage.getItem('fleetops-profile') || '{}') } } catch { return defaultProfile } })
  const [history, setHistory] = useState<HistoryEntry[]>(() => { try { const saved = JSON.parse(localStorage.getItem('fleetops-history') || 'null'); return Array.isArray(saved) ? saved : defaultHistory } catch { return defaultHistory } })
  const [pageContext, setPageContext] = useState<NavigationContext>({})
  const currentRows = useMemo(() => page !== 'Dashboard' && page !== 'Reports' ? data[page] : [], [data, page])

  const navigate = (next: Page, context: NavigationContext = {}) => {
    setPage(next)
    setPageContext(context)
    setSidebarOpen(false)
    const selectedStatus = context.status
    if (selectedStatus) window.setTimeout(() => showToast(`Showing ${selectedStatus.toLowerCase()} ${next.toLowerCase()}.`, 'info'), 80)
  }
  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    setToast({ message, type })
    window.setTimeout(() => setToast(null), 3200)
  }
  const logActivity = (action: string, detail: string, category: HistoryEntry['category'] = 'Data', icon = 'edit') => {
    setHistory(current => {
      const next = [{ id: Date.now(), action, detail, category, time: new Date().toISOString(), icon }, ...current].slice(0, 100)
      localStorage.setItem('fleetops-history', JSON.stringify(next))
      return next
    })
  }
  const deleteRow = () => {
    if (page === 'Dashboard' || page === 'Reports') return
    const deleted = deleteTarget
    setData({ ...data, [page]: data[page].filter(row => row.id !== deleteTarget?.id) })
    setDeleteTarget(null)
    logActivity(`${singular[page]} deleted`, `${String(deleted?.unit ?? deleted?.name ?? deleted?.description ?? 'Record')} was removed from ${page}.`, 'Data', 'trash')
    showToast('The record was removed from the prototype.', 'error')
  }
  const addRow = (row: Row): boolean => {
    if (page === 'Dashboard' || page === 'Reports') return false
    const duplicate = duplicateMessage(page, row, data[page])
    if (duplicate) {
      logActivity('Duplicate entry blocked', `${duplicate} No record was created.`, 'System', 'alert')
      showToast(duplicate, 'warning')
      return false
    }
    const editing = modalMode === 'edit'
    setData({ ...data, [page]: editing ? data[page].map(item => item.id === row.id ? row : item) : [row, ...data[page]] })
    setModalMode(null)
    setSelectedRow(null)
    logActivity(`${singular[page]} ${editing ? 'updated' : 'created'}`, `${String(row.unit ?? row.name ?? row.description ?? 'Record')} was ${editing ? 'updated in' : 'added to'} ${page}.`, 'Data', editing ? 'edit' : 'plus')
    const needsReminder = ['Pending', 'Ongoing', 'Under Repair', 'Failed'].includes(String(row.status ?? ''))
    if (needsReminder) showToast(`${editing ? 'Changes saved.' : 'Record added.'} A follow-up reminder is active for this ${singular[page]}.`, 'warning')
    else if (page === 'Expenses' && num(row.amount) >= 5000) showToast('Expense saved. Review the high-value entry before reporting.', 'warning')
    else showToast(editing ? 'Your changes have been saved.' : 'New record added successfully.')
    return true
  }
  const saveProfile = (nextProfile: Profile) => {
    setProfile(nextProfile)
    localStorage.setItem('fleetops-profile', JSON.stringify(nextProfile))
    setSettingsOpen(false)
    logActivity('Profile settings updated', `${nextProfile.name}'s account preferences were saved.`, 'Account', 'tools')
    showToast('Your profile settings were updated.')
  }
  const clearHistory = () => {
    setHistory([])
    localStorage.setItem('fleetops-history', '[]')
    showToast('Activity history has been cleared.', 'info')
  }

  if (!loggedIn) return <div className="login-page">
    <section className="login-showcase">
      <div className="login-brand"><img src="/gc-logo.jpg" alt="Golden Choice" style={{ height: 38, borderRadius: 8, objectFit: 'contain', background: '#fff', padding: '2px 6px' }} /><span>Fleet<span>Ops</span></span></div>
      <div className="showcase-copy"><p>LOGISTICS CONTROL CENTER</p><h2>Every vehicle.<br />Every route. One view.</h2><span>Run dispatch, maintenance, deliveries, drivers, and fleet costs from one connected operations platform.</span></div>
      <div className="login-fleet-visual" aria-hidden="true">
        <img src="/fleet-logistics-3d.png" alt="" />
      </div>
      <small className="login-copyright">© 2025 FleetOps Systems.</small>
    </section>
    <section className="login-form-side">
      {(loginMode === 'signin' || loginMode === 'signup') && (
        <div className="login-card" style={{ paddingBottom: 20 }}>
          <div className="mobile-login-brand"><div className="logo-mark"><Icon name="truck" size={21} /></div><span>Fleet<b>Ops</b></span></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, padding: 4, background: '#f1f5f9', borderRadius: 10, marginBottom: 4 }}>
            <button type="button" onClick={() => setLoginMode('signin')} style={{ padding: '8px 12px', borderRadius: 8, border: 0, fontWeight: 600, fontSize: 13, cursor: 'pointer', background: loginMode === 'signin' ? '#fff' : 'transparent', color: loginMode === 'signin' ? '#0f172a' : '#64748b', boxShadow: loginMode === 'signin' ? '0 1px 3px rgba(15,23,42,.08)' : 'none' }}>Log In</button>
            <button type="button" onClick={() => setLoginMode('signup')} style={{ padding: '8px 12px', borderRadius: 8, border: 0, fontWeight: 600, fontSize: 13, cursor: 'pointer', background: loginMode === 'signup' ? '#fff' : 'transparent', color: loginMode === 'signup' ? '#0f172a' : '#64748b', boxShadow: loginMode === 'signup' ? '0 1px 3px rgba(15,23,42,.08)' : 'none' }}>Sign Up</button>
          </div>
          {loginMode === 'signin' ? (
            <form style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); setLoggedIn(true); logActivity('Account signed in', 'Administrator session started successfully.', 'Account', 'users'); window.setTimeout(() => showToast(`${unreadNotifications} unread fleet reminders are waiting for review.`, 'info'), 150) }}>
              <div className="login-heading"><small>WELCOME BACK</small><h1>Sign in to FleetOps</h1></div>
              <label>Email Address<div className="login-input"><Icon name="users" size={17} /><input type="email" required autoFocus autoComplete="email" placeholder="Email address" /></div></label>
              <label>Password<div className="login-input"><Icon name="tools" size={17} /><input type="password" required autoComplete="new-password" placeholder="Password" /><button type="button" aria-label="Show or hide password" onClick={event => { const input = event.currentTarget.parentElement?.querySelector('input'); if (input) { input.type = input.type === 'password' ? 'text' : 'password' } }} style={{ border: 0, background: 'transparent', color: '#8a96a7', padding: 3, display: 'grid', placeItems: 'center' }}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><style>{`.eye-hidden{display:none}.login-input input[type="text"]+button svg .eye-visible{display:none}.login-input input[type="text"]+button svg .eye-hidden{display:block}`}</style><g className="eye-visible"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></g><g className="eye-hidden"><path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.3A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.1 3.2M6.6 6.6C3.6 8.6 2 12 2 12s3.5 8 10 8a9.8 9.8 0 0 0 5.4-1.6" /></g></svg></button></div></label>
              <div className="login-options" style={{ marginTop: -6 }}><button type="button" style={{ marginLeft: 'auto' }} onClick={() => { setResetSent(false); setResetTarget(''); setLoginMode('forgot') }}>Forgot password?</button></div>
              <button className="primary-button login-submit">Sign in <Icon name="chevron" size={16} /></button>
            </form>
    ) : (
            <form style={{ display: 'grid', gap: 11 }} onSubmit={async e => {
              e.preventDefault();
              const form = e.currentTarget;
              const firstName = (form.elements.namedItem('firstName') as HTMLInputElement).value.trim();
              const middleName = (form.elements.namedItem('middleName') as HTMLInputElement).value.trim();
              const lastName = (form.elements.namedItem('lastName') as HTMLInputElement).value.trim();
              const ext = (form.elements.namedItem('extension') as HTMLInputElement).value.trim();
              const email = (form.elements.namedItem('signupEmail') as HTMLInputElement).value.trim();
              const password = (form.elements.namedItem('signupPassword') as HTMLInputElement).value;
              const confirmPassword = (form.elements.namedItem('confirmPassword') as HTMLInputElement).value;
              const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
              if (!strongPassword.test(password)) {
                setSignupError('Password must be 8+ characters with uppercase, lowercase, number, and special character.');
                return;
              }
              if (password !== confirmPassword) {
                setSignupError('Passwords do not match.');
                return;
              }
              setSignupError('');
              setSendingEmail(true);
              const code = String(Math.floor(100000 + Math.random() * 900000));
              const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              try {
                await sendEmailJS('template_pzofq39', { email, passcode: code, time: expiresAt });
              } catch {
                // Continue to verification screen
              } finally {
                setSendingEmail(false);
              }
              const fullName = [firstName, middleName, lastName, ext].filter(Boolean).join(' ');
              setPendingSignup({ name: fullName || 'User', email, code });
              setVerifyCodeInput('');
              setVerifyError('');
              setLoginMode('verify');
            }}>
              <div className="login-heading"><small>GET STARTED</small><h1>Create your account</h1></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label>First Name <span style={{ color: '#c62828' }}>*</span><div className="login-input"><Icon name="users" size={16} /><input name="firstName" required autoFocus placeholder="Alex" /></div></label>
                <label>Middle Name<div className="login-input"><Icon name="users" size={16} /><input name="middleName" placeholder="Optional" /></div></label>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: 10 }}>
                <label>Last Name <span style={{ color: '#c62828' }}>*</span><div className="login-input"><Icon name="users" size={16} /><input name="lastName" required placeholder="Santos" /></div></label>
                <label>Extension<div className="login-input"><input name="extension" placeholder="Jr., III" /></div></label>
              </div>
              <label>Email <span style={{ color: '#c62828' }}>*</span><div className="login-input"><Icon name="users" size={16} /><input name="signupEmail" type="email" required placeholder="alex@company.com" /></div></label>
              <label>Password <span style={{ color: '#c62828' }}>*</span><div className="login-input"><Icon name="tools" size={16} /><input name="signupPassword" type="password" required autoComplete="new-password" value={signupPassword} onChange={e => { setSignupPassword(e.target.value); setSignupError('') }} placeholder="8+ chars, A-Z, a-z, 0-9, symbol" /><button type="button" aria-label="Show or hide password" onClick={event => { const input = event.currentTarget.parentElement?.querySelector('input'); if (input) { input.type = input.type === 'password' ? 'text' : 'password' } }} style={{ border: 0, background: 'transparent', color: '#8a96a7', padding: 3, display: 'grid', placeItems: 'center' }}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><g className="eye-visible"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></g><g className="eye-hidden"><path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.3A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.1 3.2M6.6 6.6C3.6 8.6 2 12 2 12s3.5 8 10 8a9.8 9.8 0 0 0 5.4-1.6" /></g></svg></button></div></label>
              {signupPassword.length > 0 && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(signupPassword) && (
                <small style={{ color: '#d97706', fontSize: 12, fontWeight: 500, lineHeight: 1.35 }}>Reminder: Use 8+ characters with uppercase, lowercase, a number, and a symbol.</small>
              )}
              <label>Confirm Password <span style={{ color: '#c62828' }}>*</span><div className="login-input"><Icon name="tools" size={16} /><input name="confirmPassword" type="password" required autoComplete="new-password" value={signupConfirm} onChange={e => { setSignupConfirm(e.target.value); setSignupError('') }} placeholder="Re-enter password" /><button type="button" aria-label="Show or hide password" onClick={event => { const input = event.currentTarget.parentElement?.querySelector('input'); if (input) { input.type = input.type === 'password' ? 'text' : 'password' } }} style={{ border: 0, background: 'transparent', color: '#8a96a7', padding: 3, display: 'grid', placeItems: 'center' }}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><g className="eye-visible"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></g><g className="eye-hidden"><path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.3A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2.1 3.2M6.6 6.6C3.6 8.6 2 12 2 12s3.5 8 10 8a9.8 9.8 0 0 0 5.4-1.6" /></g></svg></button></div></label>
              {signupConfirm.length > 0 && (
                <small style={{ color: signupPassword === signupConfirm ? '#16a34a' : '#c62828', fontSize: 12, fontWeight: 600 }}>
                  {signupPassword === signupConfirm ? 'Passwords match.' : 'Passwords do not match.'}
                </small>
              )}
              {signupPassword.length === 0 && <small style={{ color: '#64748b', fontSize: 12, lineHeight: 1.35 }}>Use at least 8 characters with uppercase, lowercase, a number, and a symbol.</small>}
              {signupError && <div style={{ color: '#c62828', fontSize: 12.5, fontWeight: 600 }}>{signupError}</div>}
              <button className="primary-button login-submit">Create account <Icon name="chevron" size={16} /></button>
            </form>
          )}
        </div>
      )}
      {loginMode === 'verify' && pendingSignup && (
        <form className="login-card" onSubmit={e => {
          e.preventDefault();
          if (verifyCodeInput.trim() !== pendingSignup.code) {
            setVerifyError('Invalid confirmation code. Please check your email.');
            return;
          }
          setProfile(prev => ({ ...prev, name: pendingSignup.name, email: pendingSignup.email }));
          setPendingSignup(null);
          setLoginMode('signin');
          logActivity('Account verified', `Confirmed email ${pendingSignup.email}.`, 'Account', 'users');
          window.setTimeout(() => showToast(`Email confirmed for ${pendingSignup.email}! You can now sign in.`, 'success'), 100);
        }}>
          <div className="mobile-login-brand"><div className="logo-mark"><Icon name="truck" size={21} /></div><span>Fleet<b>Ops</b></span></div>
          <div className="login-heading"><small>EMAIL CONFIRMATION</small><h1>Confirm your email</h1></div>
          <div style={{ padding: '12px 14px', borderRadius: 12, background: '#eef5ff', border: '1px solid #cfe0ff', color: '#1b4b9c', fontSize: 13.5, lineHeight: 1.5 }}>
            We sent a confirmation link &amp; code to <strong>{pendingSignup.email}</strong>. Enter the 6-digit code from the link (<code>code=...</code>) below to continue.
          </div>
          <label>Confirmation Code <span style={{ color: '#c62828' }}>*</span><div className="login-input"><Icon name="tools" size={16} /><input required autoFocus maxLength={6} value={verifyCodeInput} onChange={e => { setVerifyCodeInput(e.target.value); setVerifyError('') }} placeholder="6-digit code" /></div></label>
          {verifyError && <div style={{ color: '#c62828', fontSize: 12.5, fontWeight: 600 }}>{verifyError}</div>}
          <div style={{ display: 'grid', gap: 10, marginTop: 4 }}>
            <button className="primary-button login-submit">Verify &amp; continue <Icon name="chevron" size={16} /></button>
            <button type="button" onClick={() => setLoginMode('signup')} style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #d7e0ec', background: '#fff', color: '#425466', fontWeight: 600, cursor: 'pointer' }}>Back to Sign Up</button>
          </div>
        </form>
      )}
      {loginMode === 'forgot' && (
        <form className="login-card" onSubmit={async e => {
          e.preventDefault();
          setEmailError('');
          setSendingEmail(true);
          try {
            await sendEmailJS('template_nhz8i7t', { email: resetTarget.trim(), link: `${window.location.origin}/?reset=${encodeURIComponent(resetTarget.trim())}` });
            setResetSent(true);
          } catch {
            setEmailError('Could not send email. Please check the email address and try again.');
          } finally {
            setSendingEmail(false);
          }
        }}>
          <div className="mobile-login-brand"><div className="logo-mark"><Icon name="truck" size={21} /></div><span>Fleet<b>Ops</b></span></div>
          <div className="login-heading"><small>ACCOUNT RECOVERY</small><h1>Reset your password</h1></div>
          {resetSent ? (
            <div style={{ padding: '14px 16px', borderRadius: 12, background: '#eef5ff', border: '1px solid #cfe0ff', color: '#1b4b9c', fontSize: 14, lineHeight: 1.5 }}>
              Password reset instructions have been sent to <strong>{resetTarget}</strong>. Please check your inbox.
            </div>
    ) : (
            <label>Email<div className="login-input"><Icon name="users" size={17} /><input type="email" required autoFocus value={resetTarget} onChange={e => { setResetTarget(e.target.value); setEmailError('') }} placeholder="yourname@gmail.com" /></div></label>
          )}
          {emailError && <div style={{ color: '#c62828', fontSize: 12.5, fontWeight: 600 }}>{emailError}</div>}
          {!resetSent && <button disabled={sendingEmail} className="primary-button login-submit">{sendingEmail ? 'Sending...' : 'Send reset link'} <Icon name="chevron" size={16} /></button>}
          <button type="button" onClick={() => { setEmailError(''); setLoginMode('signin') }} style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #d7e0ec', background: '#fff', color: '#425466', fontWeight: 600, cursor: 'pointer' }}>Back to Sign In</button>
        </form>
      )}
      {loginMode === 'gmail' && (
        <form className="login-card" onSubmit={e => {
          e.preventDefault();
          const email = gmailAddress.trim().toLowerCase();
          if (!email.endsWith('@gmail.com')) { setGmailError('Please enter a valid @gmail.com address.'); return; }
          const name = gmailName.trim() || email.split('@')[0];
          setProfile(prev => ({ ...prev, name, email }));
          setLoggedIn(true);
          logActivity('Gmail account registered', `Signed up with ${email}.`, 'Account', 'users');
          window.setTimeout(() => showToast(`Welcome, ${name}! Signed up with ${email}.`, 'info'), 150);
        }}>
          <div className="mobile-login-brand"><div className="logo-mark"><Icon name="truck" size={21} /></div><span>Fleet<b>Ops</b></span></div>
          <div className="login-heading"><small>CREATE ACCOUNT</small><h1>Sign up with Gmail</h1></div>
          <label>Full Name<div className="login-input"><Icon name="users" size={17} /><input required autoFocus value={gmailName} onChange={e => setGmailName(e.target.value)} placeholder="Alex Santos" /></div></label>
          <label>Gmail Address<div className="login-input"><Icon name="users" size={17} /><input type="email" required value={gmailAddress} onChange={e => { setGmailAddress(e.target.value); setGmailError('') }} placeholder="yourname@gmail.com" /></div></label>
          {gmailError && <div style={{ color: '#c62828', fontSize: 13, fontWeight: 500 }}>{gmailError}</div>}
          <button className="primary-button login-submit">Create account &amp; sign in <Icon name="chevron" size={16} /></button>
          <button type="button" onClick={() => setLoginMode('signin')} style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #d7e0ec', background: '#fff', color: '#425466', fontWeight: 600, cursor: 'pointer' }}>Back to Sign In</button>
        </form>
      )}
    </section>
  </div>

  return <div className="app-shell">
    <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="brand"><img src="/gc-logo.jpg" alt="Golden Choice" style={{ height: 32, borderRadius: 6, objectFit: 'contain', background: '#fff', padding: '2px 5px' }} /><span>Fleet<b>Ops</b></span><button className="sidebar-collapse" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 3v18M15 8l-4 4 4 4" /></svg></button></div>
      <nav style={{ scrollbarWidth: 'none' }}><style>{`.sidebar nav::-webkit-scrollbar{display:none}`}</style>{nav.map(item => <div key={item.label}>{item.section && <div className="nav-group">{item.section}</div>}<button data-label={item.label} aria-label={item.label} className={page === item.label ? 'active' : ''} onClick={() => navigate(item.label)}><Icon name={item.icon} size={19} /><span>{item.label}</span>{item.count && <em className="nav-count">{item.count}</em>}{page === item.label && <i className="active-mark" />}</button></div>)}</nav>
      <div className="sidebar-profile"><button className="profile-avatar-button" onClick={() => setProfileMenuOpen(!profileMenuOpen)} aria-label="Open account menu"><ProfileAvatar profile={profile} className="profile-avatar" /></button><div><strong>{profile.name}</strong><span>Administrator</span></div><button className="profile-kebab" onClick={() => setProfileMenuOpen(!profileMenuOpen)} aria-label="Open account menu" aria-expanded={profileMenuOpen}><svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" /></svg></button>{profileMenuOpen && <div className="profile-popover" style={{ position: 'fixed', left: sidebarCollapsed ? 88 : 'min(276px, calc(100vw - 247px))', right: 'auto', bottom: 18, width: 235, background: 'var(--navy)', borderColor: '#2a3e56', color: '#fff' }}><style>{`.profile-popover .profile-popover-head{border-color:#2a3e56}.profile-popover .profile-popover-head strong,.profile-popover>button strong{color:#fff}.profile-popover .profile-popover-head small,.profile-popover>button small{color:#8190a3}.profile-popover>button{color:#a8b5c5}.profile-popover>button:hover{color:#75a2ff;background:#172a41}.profile-popover>button.popover-logout:hover{color:#ff7b86;background:#3a2431}`}</style><div className="profile-popover-head"><ProfileAvatar profile={profile} /><div><strong>{profile.name}</strong><small>{profile.email}</small></div></div><button onClick={() => { setProfileMenuOpen(false); setSettingsOpen(true) }}><Icon name="tools" size={17} /><span><strong>Settings</strong><small>Profile and preferences</small></span><Icon name="chevron" size={14} /></button><button onClick={() => { setProfileMenuOpen(false); setHistoryOpen(true) }}><Icon name="history" size={17} /><span><strong>History</strong><small>Review recent account activity</small></span><Icon name="chevron" size={14} /></button><button className="popover-logout" onClick={() => { setProfileMenuOpen(false); setLogoutOpen(true) }}><Icon name="logout" size={17} /><span><strong>Log out</strong><small>End your current session</small></span></button></div>}</div>
    </aside>
    {sidebarOpen && <button className="mobile-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}
    <main className={`main ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <header className="topbar"><button className="menu-button" onClick={() => setSidebarOpen(true)}><Icon name="menu" /></button><div className="breadcrumb"><span>FleetOps</span><Icon name="chevron" size={14} /><strong style={{ color: '#2f6fed' }}>{page}</strong></div><div className="top-actions notification-wrap"><button className={`notification ${notificationsOpen ? 'active' : ''}`} onClick={() => setNotificationsOpen(!notificationsOpen)} aria-label="Open notifications" aria-expanded={notificationsOpen}><Icon name="bell" size={20} />{unreadNotifications > 0 && <i />}</button>{notificationsOpen && <div className="notification-menu"><div className="notification-head"><div><strong>Notifications</strong><span>{unreadNotifications} unread updates</span></div><button onClick={() => setUnreadNotifications(0)}>Mark all as read</button></div><div className="notification-list"><button onClick={() => { setUnreadNotifications(Math.max(0, unreadNotifications - 1)); navigate('Maintenance'); setNotificationsOpen(false) }}><span className="notification-symbol maintenance"><Icon name="tools" size={17} /></span><span><strong>Maintenance due soon</strong><small>TRK-002 is due for service in 3 days.</small><time>12 min ago</time></span>{unreadNotifications > 0 && <i />}</button><button onClick={() => { setUnreadNotifications(Math.max(0, unreadNotifications - 1)); navigate('Trips'); setNotificationsOpen(false) }}><span className="notification-symbol trip"><Icon name="route" size={17} /></span><span><strong>Trip completed</strong><small>TRK-001 arrived in Batangas City.</small><time>1 hour ago</time></span>{unreadNotifications > 1 && <i />}</button><button onClick={() => { setUnreadNotifications(Math.max(0, unreadNotifications - 1)); navigate('Fuel'); setNotificationsOpen(false) }}><span className="notification-symbol fuel"><Icon name="fuel" size={17} /></span><span><strong>Fuel entry recorded</strong><small>₱5,362.50 was logged for TRK-001.</small><time>3 hours ago</time></span>{unreadNotifications > 2 && <i />}</button></div><button className="notification-footer" onClick={() => { setNotificationsOpen(false); showToast('You’re all caught up.') }}>View notification activity</button></div>}</div></header>
      <div className="page-content">
        <div className="page-title"><div><h1>{page}</h1><span>{pageDescriptions[page]}</span></div><div className="today"><Icon name="calendar" size={17} /><span>Friday, June 20, 2025</span></div></div>
        {page === 'Dashboard' ? <Dashboard data={data} goTo={navigate} /> : page === 'Reports' ? <Reports /> : <ModulePage key={`${page}-${pageContext.status ?? ''}-${pageContext.view ?? ''}`} page={page} rows={currentRows} initialStatus={pageContext.status} initialView={pageContext.view} onDelete={setDeleteTarget} onAdd={() => { setSelectedRow(null); setModalMode('add') }} onEdit={row => { setSelectedRow(row); setModalMode('edit') }} onDuplicate={row => { const copy = { ...row, id: Date.now(), unit: `${row.unit}-COPY` }; setData(prev => ({ ...prev, [page]: [copy, ...prev[page]] })); showToast(`Duplicated ${row.unit}.`, 'info'); }} />}
      </div>
    </main>
    {modalMode && <RecordModal page={page} row={selectedRow} drivers={data.Drivers} vehicles={data.Vehicles} onClose={() => { setModalMode(null); setSelectedRow(null) }} onSave={addRow} onDelete={setDeleteTarget} />}
    {deleteTarget && <DeleteModal row={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={deleteRow} />}
    {settingsOpen && <SettingsModal profile={profile} onClose={() => setSettingsOpen(false)} onSave={saveProfile} />}
    {logoutOpen && <LogoutModal onClose={() => setLogoutOpen(false)} onConfirm={() => { setLogoutOpen(false); logActivity('Account signed out', 'Administrator session ended.', 'Account', 'logout'); showToast('You have been signed out.'); window.setTimeout(() => setLoggedIn(false), 650) }} />}
    {historyOpen && <HistoryModal entries={history} onClose={() => setHistoryOpen(false)} onClear={clearHistory} />}
    {toast && <Toaster message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
  </div>
}
