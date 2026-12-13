import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Car,
  ChevronDown,
  FileSpreadsheet,
  Fuel,
  History,
  IdCard,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Route,
  Search,
  Settings,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ASSETS } from '../data/seedData';
import { PageId } from '../types/fleet';
import { ImageWithFallback } from './ImageWithFallback';
import { ProfileSettingsModal } from './ProfileSettingsModal';

interface NavGroup {
  label: string;
  items: { id: PageId; label: string; Icon: React.FC<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Main',
    items: [
      { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
      { id: 'gps', label: 'GPS Monitoring', Icon: MapPin },
    ],
  },
  {
    label: 'Fleet Management',
    items: [
      { id: 'vehicles', label: 'Vehicles', Icon: Car },
      { id: 'drivers', label: 'Drivers', Icon: IdCard },
      { id: 'trips', label: 'Trips', Icon: Route },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'fuel', label: 'Fuel Management', Icon: Fuel },
      { id: 'maintenance', label: 'Maintenance', Icon: Wrench },
      { id: 'deliveries', label: 'Deliveries', Icon: PackageCheck },
      { id: 'expenses', label: 'Expenses', Icon: Receipt },
    ],
  },
  {
    label: 'Analytics',
    items: [{ id: 'reports', label: 'Reports', Icon: FileSpreadsheet }],
  },
  {
    label: 'Administration',
    items: [
      { id: 'users', label: 'User Management', Icon: Users },
      { id: 'activity', label: 'Activity Logs', Icon: Activity },
    ],
  },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Dashboard',
  gps: 'GPS Monitoring',
  vehicles: 'Vehicles',
  drivers: 'Drivers',
  trips: 'Trips & Dispatch',
  fuel: 'Fuel Management',
  maintenance: 'Maintenance & Repairs',
  deliveries: 'Deliveries & POD',
  expenses: 'Expenses & Cost Ledger',
  reports: 'Reports & Analytics',
  users: 'User Management',
  activity: 'Activity Logs',
  login: 'Sign In',
  signup: 'Create Account',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentPage,
    currentUser,
    sidebarCollapsed,
    toggleSidebar,
    navigate,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    vehicles,
    drivers,
    trips,
    waybills,
    confirmAction,
    logout,
    setFocusedUnit,
  } = useFleet();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setAccountOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; page: PageId; unit?: string }[] = [];

    vehicles.forEach((v) => {
      if (
        v.unitNumber.toLowerCase().includes(q) ||
        v.plateNumber.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${v.unitNumber} · ${v.plateNumber}`,
          sub: `${v.model} (${v.status})`,
          page: 'vehicles',
          unit: v.unitNumber,
        });
      }
    });

    drivers.forEach((d) => {
      if (d.name.toLowerCase().includes(q) || d.licenseNumber.toLowerCase().includes(q)) {
        results.push({
          label: d.name,
          sub: `Driver · ${d.assignedUnit}`,
          page: 'drivers',
        });
      }
    });

    trips.forEach((t) => {
      if (
        t.id.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q) ||
        t.unitNumber.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${t.id} (${t.unitNumber})`,
          sub: `${t.origin} → ${t.destination}`,
          page: 'trips',
        });
      }
    });

    waybills.forEach((w) => {
      if (w.id.toLowerCase().includes(q) || w.customer.toLowerCase().includes(q)) {
        results.push({
          label: `${w.id} · ${w.customer}`,
          sub: `Waybill (${w.status})`,
          page: 'deliveries',
        });
      }
    });

    return results.slice(0, 6);
  }, [drivers, globalQuery, trips, vehicles, waybills]);

  const handleLogoutClick = () => {
    setAccountOpen(false);
    confirmAction({
      title: 'Log out of FleetCore PH?',
      message: `End active session for ${currentUser.name}? You can sign back in anytime.`,
      confirmLabel: 'Log Out',
      variant: 'danger',
      onConfirm: () => {
        logout();
      },
    });
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Persistent Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 flex-shrink-0 bg-dark-navy border-r border-on-surface-subtle transition-[width] duration-150 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex-1 min-h-0 flex flex-col">
          <div
            className={`h-16 px-gutter-lg flex items-center border-b border-on-surface-subtle ${
              sidebarCollapsed ? 'justify-center px-3' : 'justify-between gap-gutter-sm'
            }`}
          >
            <div className="flex items-center gap-gutter-sm min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (sidebarCollapsed) toggleSidebar();
                  else navigate('dashboard');
                }}
                aria-label="Golden Choice"
                className="flex-shrink-0 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-warning"
              >
                <ImageWithFallback
                  src={ASSETS.logo}
                  alt="Golden Choice Logo"
                  fallbackText="GC"
                  className="h-9 w-auto object-contain flex-shrink-0"
                  fallbackClassName="h-9 w-9 rounded bg-warning text-on-warning text-label-md"
                />
              </button>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="font-headline font-bold italic text-title-md tracking-tight leading-none uppercase text-on-dark-navy">
                    Golden Choice
                  </p>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={toggleSidebar}
                aria-expanded={!sidebarCollapsed}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="inline-flex items-center justify-center w-8 h-8 rounded text-on-dark-navy hover:bg-on-surface-subtle hover:text-surface transition-colors flex-shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav
            aria-label="Primary Navigation"
            className="overscroll-contain overlay-scroll flex-1 px-gutter-md py-gutter-lg space-y-gutter-lg overflow-y-auto"
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                {!sidebarCollapsed && (
                  <p className="px-gutter-md mb-gutter-xs font-label text-label-sm text-border-strong uppercase">
                    {group.label}
                  </p>
                )}
                <div className="space-y-gutter-xs">
                  {group.items.map((item) => {
                    const active = currentPage === item.id;
                    const IconComp = item.Icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        title={item.label}
                        aria-current={active ? 'page' : undefined}
                        className={`w-full flex items-center gap-gutter-md py-gutter-sm rounded transition-colors ${
                          sidebarCollapsed ? 'justify-center px-3' : 'px-gutter-md'
                        } ${
                          active
                            ? 'bg-warning text-on-warning font-semibold'
                            : 'text-surface hover:bg-on-surface-subtle hover:text-on-dark-navy'
                        }`}
                      >
                        <IconComp className="w-4 h-4 flex-shrink-0" />
                        {!sidebarCollapsed && (
                          <span className="font-label text-label-lg truncate">{item.label}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-gutter-md border-t border-on-surface-subtle">
            {sidebarCollapsed ? (
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="w-full flex items-center justify-center py-2 rounded text-on-dark-navy hover:bg-on-surface-subtle"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center justify-between gap-2 px-gutter-sm">
                <div className="min-w-0">
                  <p className="font-label text-label-sm text-surface truncate">
                    {currentUser.name}
                  </p>
                  <p className="font-body text-[11px] text-border-strong truncate">
                    {currentUser.roleTitle} · FleetCore PH
                  </p>
                </div>
                <span className="w-2 h-2 rounded-full bg-accent-green flex-shrink-0" title="Online" />
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding-left] duration-150 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-surface border-b border-border px-gutter-lg sm:px-page-margin flex items-center justify-between gap-gutter-md no-print">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-dark-navy truncate">
              {PAGE_TITLES[currentPage]}
            </h1>
          </div>

          <div className="flex items-center gap-gutter-md">
            {/* Global Quick Search */}
            <div ref={searchRef} className="relative hidden md:block w-72">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={globalQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search plate, trip, driver..."
                className="w-full pl-9 pr-gutter-md py-1.5 rounded bg-background border border-border text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
              />
              {searchOpen && globalQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-surface border border-border rounded-md shadow-xl z-40 overflow-hidden">
                  {searchResults.length === 0 ? (
                    <p className="p-gutter-md text-body-sm text-on-surface-variant">
                      No matching vehicles, trips, or drivers.
                    </p>
                  ) : (
                    <div className="divide-y divide-border">
                      {searchResults.map((res, idx) => (
                        <button
                          key={`${res.label}-${idx}`}
                          type="button"
                          onClick={() => {
                            if (res.unit) setFocusedUnit(res.unit);
                            navigate(res.page);
                            setSearchOpen(false);
                            setGlobalQuery('');
                          }}
                          className="w-full text-left px-gutter-md py-gutter-sm hover:bg-surface-subtle transition-colors"
                        >
                          <p className="font-title text-title-sm text-dark-navy">{res.label}</p>
                          <p className="font-body text-[12px] text-on-surface-variant truncate">
                            {res.sub}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-on-danger font-mono text-[10px] font-semibold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface border border-border rounded-md shadow-xl z-40 overflow-hidden">
                  <div className="px-gutter-lg py-gutter-md border-b border-border flex items-center justify-between">
                    <span className="font-title text-title-sm text-dark-navy">
                      Fleet Alerts ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="font-label text-label-md text-warning hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="divide-y divide-border max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                          navigate(n.targetPage);
                        }}
                        className={`w-full text-left px-gutter-lg py-gutter-md hover:bg-surface-subtle transition-colors flex items-start gap-gutter-sm ${
                          n.unread ? 'bg-warning-container/40' : ''
                        }`}
                      >
                        <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-title text-title-sm text-dark-navy truncate">
                              {n.title}
                            </p>
                            <span className="font-mono text-[11px] text-on-surface-variant flex-shrink-0">
                              {n.time}
                            </span>
                          </div>
                          <p className="font-body text-[12px] text-on-surface-variant mt-0.5">
                            {n.detail}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Account Dropdown */}
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((p) => !p)}
                aria-expanded={accountOpen}
                className="flex items-center gap-gutter-sm pl-1 pr-2 py-1 rounded border border-border bg-surface hover:bg-surface-subtle transition-colors"
              >
                <ImageWithFallback
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  fallbackText={currentUser.initials}
                  className="w-7 h-7 rounded-full object-cover flex-shrink-0"
                  fallbackClassName="w-7 h-7 rounded-full bg-dark-navy text-on-dark-navy text-[11px]"
                />
                <div className="hidden sm:block text-left leading-tight">
                  <p className="font-title text-[13px] font-semibold text-dark-navy">
                    {currentUser.name}
                  </p>
                  <p className="font-body text-[11px] text-on-surface-variant">
                    {currentUser.roleTitle}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-md shadow-xl z-40 overflow-hidden">
                  <div className="px-gutter-lg py-gutter-md border-b border-border bg-background/60">
                    <p className="font-title text-title-sm text-dark-navy truncate">
                      {currentUser.name}
                    </p>
                    <p className="font-body text-[12px] text-on-surface-variant truncate">
                      {currentUser.email}
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        setProfileOpen(true);
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm text-body-sm text-on-surface hover:bg-surface-subtle"
                    >
                      <Settings className="w-4 h-4 text-on-surface-variant" />
                      <span>Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('activity');
                      }}
                      className="w-full flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm text-body-sm text-on-surface hover:bg-surface-subtle"
                    >
                      <History className="w-4 h-4 text-on-surface-variant" />
                      <span>History</span>
                    </button>
                  </div>
                  <div className="border-t border-border py-1">
                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="w-full flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm text-body-sm text-danger hover:bg-danger-container/50 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-gutter-lg sm:p-page-margin max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 lg:hidden flex"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] bg-dark-navy text-surface h-full flex flex-col border-r border-on-surface-subtle shadow-2xl"
          >
            <div className="h-16 px-gutter-lg flex items-center justify-between border-b border-on-surface-subtle">
              <div className="flex items-center gap-gutter-sm">
                <ImageWithFallback
                  src={ASSETS.logo}
                  alt="Golden Choice"
                  fallbackText="GC"
                  className="h-8 w-auto object-contain"
                  fallbackClassName="h-8 w-8 rounded bg-warning text-on-warning text-label-md"
                />
                <span className="font-headline font-bold italic text-title-md uppercase text-on-dark-navy">
                  Golden Choice
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 rounded flex items-center justify-center text-surface hover:bg-on-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-gutter-md py-gutter-lg space-y-gutter-lg">
              {NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="px-gutter-md mb-gutter-xs font-label text-label-sm text-border-strong uppercase">
                    {group.label}
                  </p>
                  <div className="space-y-gutter-xs">
                    {group.items.map((item) => {
                      const active = currentPage === item.id;
                      const IconComp = item.Icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            navigate(item.id);
                            setMobileOpen(false);
                          }}
                          className={`w-full flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded ${
                            active
                              ? 'bg-warning text-on-warning font-semibold'
                              : 'text-surface hover:bg-on-surface-subtle'
                          }`}
                        >
                          <IconComp className="w-4 h-4 flex-shrink-0" />
                          <span className="font-label text-label-lg">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      <ProfileSettingsModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
};
