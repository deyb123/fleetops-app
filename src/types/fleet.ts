export type PageId =
  | 'dashboard'
  | 'gps'
  | 'vehicles'
  | 'drivers'
  | 'trips'
  | 'fuel'
  | 'maintenance'
  | 'deliveries'
  | 'expenses'
  | 'reports'
  | 'users'
  | 'activity'
  | 'login'
  | 'signup';

export type VehicleStatus = 'Available' | 'In Use' | 'Maintenance';

export interface Vehicle {
  id: string;
  unitNumber: string;
  plateNumber: string;
  model: string;
  type: string;
  driverName: string;
  driverInitials: string;
  driverAvatar?: string;
  status: VehicleStatus;
  odometer: number;
  fuelLevel: number;
  lastUpdated: string;
  corridor: string;
  imageUrl?: string;
  orcrExpiry: string;
}

export type DriverStatus = 'On Trip' | 'Available' | 'Off Duty';

export interface Driver {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  licenseNumber: string;
  restrictions: string;
  expiryDate: string;
  expirySoon?: boolean;
  assignedUnit: string;
  phone: string;
  status: DriverStatus;
  tripsCompleted: number;
  safetyRating: string;
  address: string;
}

export type TripStatus = 'Ongoing' | 'Scheduled' | 'Completed' | 'Cancelled';

export interface Trip {
  id: string;
  unitNumber: string;
  plateNumber: string;
  driverName: string;
  origin: string;
  destination: string;
  corridor: string;
  cargoSummary: string;
  scheduleDate: string;
  eta: string;
  distanceKm: number;
  status: TripStatus;
  progressPct: number;
  routePoints: [number, number][];
}

export type FuelStatus = 'Verified' | 'Pending';

export interface FuelLog {
  id: string;
  date: string;
  unitNumber: string;
  plateNumber: string;
  driverName: string;
  station: string;
  fleetCard: 'Petron Fleet' | 'Shell Fleet' | 'Caltex StarCard';
  liters: number;
  totalAmount: number;
  odometer: number;
  efficiencyKmL: number;
  status: FuelStatus;
}

export type WorkOrderStatus = 'Overdue' | 'In Progress' | 'Scheduled' | 'Completed';

export interface WorkOrder {
  id: string;
  unitNumber: string;
  plateNumber: string;
  serviceType: string;
  workshop: string;
  scheduledDate: string;
  odometerAtService: number;
  estimatedCost: number;
  mechanic: string;
  status: WorkOrderStatus;
  notes: string;
}

export type WaybillStatus = 'Delivered' | 'In Transit' | 'Pending POD' | 'Dispatched';

export interface Waybill {
  id: string;
  tripId: string;
  unitNumber: string;
  driverName: string;
  customer: string;
  destination: string;
  cartons: number;
  weightKg: number;
  dispatchDate: string;
  receivedBy?: string;
  deliveredAt?: string;
  status: WaybillStatus;
}

export type ExpenseCategory = 'Toll & RFID' | 'Driver Allowance' | 'Parts & Repair' | 'Permits & LTO';
export type ExpenseStatus = 'Approved' | 'Pending';

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  account: string;
  unitOrRef: string;
  description: string;
  amount: number;
  submittedBy: string;
  status: ExpenseStatus;
}

export type ReportCategory = 'Finance' | 'Fuel' | 'Trips' | 'Maintenance';

export interface ReportItem {
  id: string;
  createdAt: string;
  title: string;
  category: ReportCategory;
  period: string;
  summary: string;
  status: 'Ready';
}

export type UserRole = 'Admin' | 'Dispatcher' | 'Viewer';
export type UserStatus = 'Active' | 'Inactive';

export interface StaffUser {
  id: string;
  name: string;
  initials: string;
  roleTitle: string;
  role: UserRole;
  email: string;
  phone: string;
  lastLogin: string;
  status: UserStatus;
  avatarUrl?: string;
}

export type AuditSeverity = 'Info' | 'Notice' | 'Alert' | 'Audit';

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: string;
  module: 'Fleet' | 'GPS' | 'Trips' | 'Fuel' | 'Maintenance' | 'Deliveries' | 'Expenses' | 'Reports' | 'Users' | 'Auth';
  action: string;
  target: string;
  severity: AuditSeverity;
}

export interface GpsUnit {
  unitNumber: string;
  plateNumber: string;
  driverName: string;
  location: string;
  coordinates: string;
  speedKmh: number | null;
  signal: 'Moving' | 'Parked' | 'Offline';
  lastPing: string;
  colorHex: string;
  pinLeftPct: number;
  pinTopPct: number;
  trackPath: string;
  endPoint: [number, number];
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  targetPage: PageId;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: 'primary' | 'danger';
  onConfirm: () => Promise<void> | void;
}
