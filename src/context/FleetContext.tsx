import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ASSETS,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_DRIVERS,
  INITIAL_EXPENSES,
  INITIAL_FUEL_LOGS,
  INITIAL_GPS_UNITS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REPORTS,
  INITIAL_TRIPS,
  INITIAL_USERS,
  INITIAL_VEHICLES,
  INITIAL_WAYBILLS,
  INITIAL_WORK_ORDERS,
} from '../data/seedData';
import {
  ActivityLog,
  AppNotification,
  AuditSeverity,
  ConfirmOptions,
  Driver,
  Expense,
  FuelLog,
  GpsUnit,
  PageId,
  ReportItem,
  StaffUser,
  ToastItem,
  ToastType,
  Trip,
  Vehicle,
  Waybill,
  WorkOrder,
} from '../types/fleet';

const STORAGE_KEY = 'fleetcore_ph_state_v1';
const SIDEBAR_KEY = 'fleetcore_sidebar_collapsed';

interface PersistedState {
  isAuthenticated: boolean;
  currentUserId: string;
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  fuelLogs: FuelLog[];
  workOrders: WorkOrder[];
  waybills: Waybill[];
  expenses: Expense[];
  reports: ReportItem[];
  users: StaffUser[];
  activityLogs: ActivityLog[];
  gpsUnits: GpsUnit[];
  notifications: AppNotification[];
  bannerDismissed: boolean;
}

const DEFAULT_STATE: PersistedState = {
  isAuthenticated: true,
  currentUserId: 'USR-001',
  vehicles: INITIAL_VEHICLES,
  drivers: INITIAL_DRIVERS,
  trips: INITIAL_TRIPS,
  fuelLogs: INITIAL_FUEL_LOGS,
  workOrders: INITIAL_WORK_ORDERS,
  waybills: INITIAL_WAYBILLS,
  expenses: INITIAL_EXPENSES,
  reports: INITIAL_REPORTS,
  users: INITIAL_USERS,
  activityLogs: INITIAL_ACTIVITY_LOGS,
  gpsUnits: INITIAL_GPS_UNITS,
  notifications: INITIAL_NOTIFICATIONS,
  bannerDismissed: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

function getHashPage(): PageId {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageId;
  const valid: PageId[] = [
    'dashboard',
    'gps',
    'vehicles',
    'drivers',
    'trips',
    'fuel',
    'maintenance',
    'deliveries',
    'expenses',
    'reports',
    'users',
    'activity',
    'login',
    'signup',
  ];
  return valid.includes(hash) ? hash : 'dashboard';
}

function formatNowStamp(): string {
  const d = new Date();
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

interface FleetContextValue extends PersistedState {
  currentPage: PageId;
  currentUser: StaffUser;
  sidebarCollapsed: boolean;
  toasts: ToastItem[];
  confirmState: ConfirmOptions | null;
  focusedUnit: string | null;
  setFocusedUnit: (unit: string | null) => void;
  navigate: (page: PageId) => void;
  toggleSidebar: () => void;
  showToast: (type: ToastType, title: string, description?: string) => void;
  dismissToast: (id: string) => void;
  confirmAction: (opts: ConfirmOptions) => void;
  closeConfirm: () => void;
  dismissBanner: () => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  recordAudit: (
    module: ActivityLog['module'],
    action: string,
    target: string,
    severity?: AuditSeverity
  ) => void;
  loginWithEmail: (email: string) => boolean;
  registerStaffUser: (payload: {
    name: string;
    email: string;
    phone: string;
    role: StaffUser['role'];
    roleTitle: string;
  }) => void;
  logout: () => void;
  updateCurrentProfile: (payload: {
    name: string;
    roleTitle: string;
    email: string;
    phone: string;
    avatarUrl?: string;
  }) => void;
  setVehicles: React.Dispatch<React.SetStateAction<Vehicle[]>>;
  setDrivers: React.Dispatch<React.SetStateAction<Driver[]>>;
  setTrips: React.Dispatch<React.SetStateAction<Trip[]>>;
  setFuelLogs: React.Dispatch<React.SetStateAction<FuelLog[]>>;
  setWorkOrders: React.Dispatch<React.SetStateAction<WorkOrder[]>>;
  setWaybills: React.Dispatch<React.SetStateAction<Waybill[]>>;
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  setReports: React.Dispatch<React.SetStateAction<ReportItem[]>>;
  setUsers: React.Dispatch<React.SetStateAction<StaffUser[]>>;
  setGpsUnits: React.Dispatch<React.SetStateAction<GpsUnit[]>>;
}

const FleetContext = createContext<FleetContextValue | null>(null);

export const FleetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initial] = useState<PersistedState>(loadInitialState);
  const [isAuthenticated, setIsAuthenticated] = useState(initial.isAuthenticated);
  const [currentUserId, setCurrentUserId] = useState(initial.currentUserId);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initial.vehicles);
  const [drivers, setDrivers] = useState<Driver[]>(initial.drivers);
  const [trips, setTrips] = useState<Trip[]>(initial.trips);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>(initial.fuelLogs);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(initial.workOrders);
  const [waybills, setWaybills] = useState<Waybill[]>(initial.waybills);
  const [expenses, setExpenses] = useState<Expense[]>(initial.expenses);
  const [reports, setReports] = useState<ReportItem[]>(initial.reports);
  const [users, setUsers] = useState<StaffUser[]>(initial.users);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initial.activityLogs);
  const [gpsUnits, setGpsUnits] = useState<GpsUnit[]>(initial.gpsUnits);
  const [notifications, setNotifications] = useState<AppNotification[]>(initial.notifications);
  const [bannerDismissed, setBannerDismissed] = useState(initial.bannerDismissed);

  const [currentPage, setCurrentPage] = useState<PageId>(() => {
    const hashPage = getHashPage();
    if (!initial.isAuthenticated && hashPage !== 'signup') return 'login';
    return hashPage;
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);
  const [focusedUnit, setFocusedUnit] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        isAuthenticated,
        currentUserId,
        vehicles,
        drivers,
        trips,
        fuelLogs,
        workOrders,
        waybills,
        expenses,
        reports,
        users,
        activityLogs,
        gpsUnits,
        notifications,
        bannerDismissed,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    isAuthenticated,
    currentUserId,
    vehicles,
    drivers,
    trips,
    fuelLogs,
    workOrders,
    waybills,
    expenses,
    reports,
    users,
    activityLogs,
    gpsUnits,
    notifications,
    bannerDismissed,
  ]);

  useEffect(() => {
    const onHashChange = () => {
      const target = getHashPage();
      if (!isAuthenticated && target !== 'login' && target !== 'signup') {
        setCurrentPage('login');
      } else {
        setCurrentPage(target);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isAuthenticated]);

  const currentUser =
    users.find((u) => u.id === currentUserId) ||
    users[0] || {
      id: 'USR-001',
      name: 'Carlos Mendoza',
      initials: 'CM',
      roleTitle: 'Fleet Admin',
      role: 'Admin' as const,
      email: 'carlos.mendoza@goldenchoice.ph',
      phone: '+63 917 555 0142',
      lastLogin: 'Today',
      status: 'Active' as const,
      avatarUrl: ASSETS.avatarCarlos,
    };

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [{ id, type, title, description }, ...prev].slice(0, 4));
      const delay = type === 'error' ? 6000 : 4200;
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, delay);
    },
    []
  );

  const navigate = useCallback(
    (page: PageId) => {
      if (!isAuthenticated && page !== 'login' && page !== 'signup') {
        setCurrentPage('login');
        window.location.hash = '#/login';
        return;
      }
      setCurrentPage(page);
      window.location.hash = `#/${page}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAuthenticated]
  );

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const confirmAction = useCallback((opts: ConfirmOptions) => {
    setConfirmState(opts);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  const recordAudit = useCallback(
    (
      module: ActivityLog['module'],
      action: string,
      target: string,
      severity: AuditSeverity = 'Info'
    ) => {
      const entry: ActivityLog = {
        id: `AUD-${Math.floor(9825 + Math.random() * 900)}`,
        timestamp: formatNowStamp(),
        actor: currentUser.name,
        actorRole: currentUser.role,
        module,
        action,
        target,
        severity,
      };
      setActivityLogs((prev) => [entry, ...prev].slice(0, 40));
    },
    [currentUser.name, currentUser.role]
  );

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('info', 'All notifications marked read');
  }, [showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  }, []);

  const loginWithEmail = useCallback(
    (email: string) => {
      const matched = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (matched && matched.status === 'Inactive') {
        showToast(
          'error',
          'Account Deactivated',
          'This account is inactive. Contact an Operations Admin.'
        );
        return false;
      }
      const chosen = matched || users[0];
      setCurrentUserId(chosen.id);
      setUsers((prev) =>
        prev.map((u) => (u.id === chosen.id ? { ...u, lastLogin: 'Just now' } : u))
      );
      setIsAuthenticated(true);
      setCurrentPage('dashboard');
      window.location.hash = '#/dashboard';
      showToast('success', `Welcome back, ${chosen.name}`, `${chosen.roleTitle} · Session active`);
      return true;
    },
    [showToast, users]
  );

  const registerStaffUser = useCallback(
    (payload: {
      name: string;
      email: string;
      phone: string;
      role: StaffUser['role'];
      roleTitle: string;
    }) => {
      const initials = payload.name
        .trim()
        .split(/\s+/)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 2);
      const newUser: StaffUser = {
        id: `USR-${String(users.length + 1).padStart(3, '0')}`,
        name: payload.name.trim(),
        initials: initials || 'GC',
        roleTitle: payload.roleTitle,
        role: payload.role,
        email: payload.email.trim(),
        phone: payload.phone.trim(),
        lastLogin: 'Just now',
        status: 'Active',
      };
      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      setIsAuthenticated(true);
      setCurrentPage('dashboard');
      window.location.hash = '#/dashboard';
      recordAudit('Auth', 'Provisioned Staff Account', `${newUser.name} (${newUser.role})`, 'Notice');
      showToast('success', 'Account Created', `Signed in as ${newUser.name}`);
    },
    [recordAudit, showToast, users.length]
  );

  const logout = useCallback(() => {
    recordAudit('Auth', 'Signed Out of Session', currentUser.email, 'Info');
    setIsAuthenticated(false);
    setCurrentPage('login');
    window.location.hash = '#/login';
    showToast('info', 'Signed Out', 'Your FleetCore PH session has ended.');
  }, [currentUser.email, recordAudit, showToast]);

  const updateCurrentProfile = useCallback(
    (payload: {
      name: string;
      roleTitle: string;
      email: string;
      phone: string;
      avatarUrl?: string;
    }) => {
      const initials = payload.name
        .trim()
        .split(/\s+/)
        .map((p) => p[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 2);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                name: payload.name.trim(),
                initials: initials || u.initials,
                roleTitle: payload.roleTitle.trim(),
                email: payload.email.trim(),
                phone: payload.phone.trim(),
                avatarUrl: payload.avatarUrl !== undefined ? payload.avatarUrl : u.avatarUrl,
              }
            : u
        )
      );
      recordAudit('Users', 'Updated Profile Settings', payload.name.trim(), 'Info');
      showToast('success', 'Profile Updated', 'Personal details saved locally.');
    },
    [currentUser.id, recordAudit, showToast]
  );

  return (
    <FleetContext.Provider
      value={{
        isAuthenticated,
        currentUserId,
        currentUser,
        currentPage,
        sidebarCollapsed,
        vehicles,
        drivers,
        trips,
        fuelLogs,
        workOrders,
        waybills,
        expenses,
        reports,
        users,
        activityLogs,
        gpsUnits,
        notifications,
        bannerDismissed,
        toasts,
        confirmState,
        focusedUnit,
        setFocusedUnit,
        navigate,
        toggleSidebar,
        showToast,
        dismissToast,
        confirmAction,
        closeConfirm,
        dismissBanner,
        markAllNotificationsRead,
        markNotificationRead,
        recordAudit,
        loginWithEmail,
        registerStaffUser,
        logout,
        updateCurrentProfile,
        setVehicles,
        setDrivers,
        setTrips,
        setFuelLogs,
        setWorkOrders,
        setWaybills,
        setExpenses,
        setReports,
        setUsers,
        setGpsUnits,
      }}
    >
      {children}
    </FleetContext.Provider>
  );
};

export function useFleet() {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error('useFleet must be used inside FleetProvider');
  return ctx;
}
