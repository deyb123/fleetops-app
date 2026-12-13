import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  IdCard,
  Phone,
  Plus,
  Search,
  Send,
  ShieldAlert,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { Driver, DriverStatus } from '../types/fleet';
import { ImageWithFallback } from '../components/ImageWithFallback';

function formatPhMobile(val: string): string {
  const digits = val.replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('63')) local = local.slice(2);
  if (local.startsWith('0')) local = local.slice(1);
  local = local.slice(0, 10);
  if (!local) return '+63 ';
  const p1 = local.slice(0, 3);
  const p2 = local.slice(3, 6);
  const p3 = local.slice(6, 10);
  return `+63 ${p1}${p2 ? ' ' + p2 : ''}${p3 ? ' ' + p3 : ''}`.trimEnd();
}

export const DriversPage: React.FC = () => {
  const { drivers, setDrivers, vehicles, showToast, confirmAction, recordAudit } = useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DriverStatus>('ALL');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);

  // Add driver state
  const [name, setName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [restrictions, setRestrictions] = useState('DL Codes B, B1, C');
  const [expiryDate, setExpiryDate] = useState('Nov 20, 2029');
  const [assignedUnit, setAssignedUnit] = useState('Unassigned');
  const [phone, setPhone] = useState('+63 917 ');
  const [address, setAddress] = useState('Valenzuela City');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

  const filteredDrivers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return drivers.filter((d) => {
      const matchesQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.licenseNumber.toLowerCase().includes(q) ||
        d.assignedUnit.toLowerCase().includes(q);
      const matchesS = statusFilter === 'ALL' || d.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [drivers, searchQuery, statusFilter]);

  const onTripCount = drivers.filter((d) => d.status === 'On Trip').length;
  const availableCount = drivers.filter((d) => d.status === 'Available').length;
  const expiringSoonCount = drivers.filter((d) => d.expirySoon).length;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = name
      .trim()
      .split(/\s+/)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2);
    const newDriver: Driver = {
      id: `DRV-${String(drivers.length + 1).padStart(3, '0')}`,
      name: name.trim(),
      initials: initials || 'DR',
      avatarUrl,
      licenseNumber: licenseNumber.trim().toUpperCase(),
      restrictions,
      expiryDate,
      assignedUnit,
      phone,
      status: 'Available',
      tripsCompleted: 0,
      safetyRating: '100.0%',
      address,
    };
    setDrivers((prev) => [newDriver, ...prev]);
    recordAudit('Fleet', 'Added Driver to Roster', `${newDriver.name} (${newDriver.licenseNumber})`, 'Notice');
    showToast('success', 'Driver Enrolled', `${newDriver.name} added to Golden Choice roster.`);
    setName('');
    setLicenseNumber('');
    setAvatarUrl(undefined);
    setAddModalOpen(false);
  };

  const handleSendReminder = (driverName: string) => {
    confirmAction({
      title: `Send LTO Renewal Reminder to ${driverName}?`,
      message: 'Dispatch an SMS and HR compliance notice regarding upcoming Professional Driver License renewal.',
      confirmLabel: 'Send Reminder',
      onConfirm: () => {
        recordAudit('Fleet', 'Sent LTO Renewal Reminder', driverName, 'Info');
        showToast('success', 'Reminder Sent', `SMS & compliance alert dispatched to ${driverName}.`);
      },
    });
  };

  const handleStatusChange = (driver: Driver, nextStatus: DriverStatus) => {
    setDrivers((prev) =>
      prev.map((d) => (d.id === driver.id ? { ...d, status: nextStatus } : d))
    );
    setSelectedDriver((prev) => (prev && prev.id === driver.id ? { ...prev, status: nextStatus } : prev));
    recordAudit('Fleet', 'Updated Driver Duty Status', `${driver.name} → ${nextStatus}`, 'Info');
    showToast('success', 'Roster Updated', `${driver.name} is now ${nextStatus}.`);
  };

  return (
    <div className="space-y-gutter-xl">
      {/* Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Driver Roster &amp; LTO Licenses
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Monitor professional driver assignments, restriction codes, and upcoming LTO license expirations.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Driver</span>
        </button>
      </section>

      {/* Renewal Warning Banner */}
      {expiringSoonCount > 0 && (
        <div
          role="alert"
          className="rounded-md bg-warning-container border border-warning px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start sm:items-center gap-gutter-md">
            <AlertTriangle className="w-5 h-5 text-on-warning-container flex-shrink-0" />
            <div>
              <p className="font-title text-title-sm text-on-warning-container">
                LTO License Renewal Due — Rico Bautista (DRV-002)
              </p>
              <p className="font-body text-body-sm text-on-warning-container/90">
                License N04-16-092341 expires Jan 05, 2027. Schedule LTO medical &amp; CDE renewal before next month.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSendReminder('Rico Bautista')}
            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-dark-navy self-start sm:self-auto"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Reminder</span>
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Total Drivers</span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {drivers.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
            Verified LTO Professional Holders
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">On Route</span>
            <IdCard className="w-4 h-4 text-warning" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {onTripCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
            Currently assigned to active trips
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Available</span>
            <CheckCircle2 className="w-4 h-4 text-accent-green" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {availableCount}
          </p>
          <p className="font-body text-body-sm text-accent-green mt-gutter-xs">
            Standby at Valenzuela Depot
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">
              Expiring &lt; 30 Days
            </span>
            <ShieldAlert className="w-4 h-4 text-danger" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {expiringSoonCount}
          </p>
          <p className="font-body text-body-sm text-danger mt-gutter-xs">Action required soon</p>
        </article>
      </section>

      {/* LTO Restriction Coverage + Upcoming Renewals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            LTO Restriction Coverage
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { label: 'Code C — Heavy Rigid Trucks (>3,500 kg)', count: '4 / 4', pct: 100, color: 'bg-accent-green' },
              { label: 'Code CE — Articulated / Wing Trailers', count: '1 / 4', pct: 25, color: 'bg-warning' },
              { label: 'Code B / B1 / B2 — Light & Utility Vans', count: '4 / 4', pct: 100, color: 'bg-primary' },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-body-sm mb-1">
                  <span className="font-medium text-on-surface">{item.label}</span>
                  <span className="font-mono font-semibold text-dark-navy tabular-nums">
                    {item.count}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Upcoming Renewals
          </h3>
          <div className="divide-y divide-border mt-gutter-sm">
            {drivers.slice(0, 3).map((d) => (
              <div key={d.id} className="py-gutter-md flex items-center justify-between gap-2">
                <div>
                  <p className="font-title text-title-sm text-dark-navy">{d.name}</p>
                  <p className="font-mono text-[12px] text-on-surface-variant">{d.licenseNumber}</p>
                </div>
                <span
                  className={`font-mono text-[12px] px-2.5 py-0.5 rounded-full ${
                    d.expirySoon
                      ? 'bg-warning-container text-on-warning-container font-semibold'
                      : 'bg-surface-subtle text-on-surface-variant'
                  }`}
                >
                  {d.expiryDate}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Search & Filter */}
      <section className="bg-surface border border-border rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search driver name, license no., or assigned unit..."
            className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | DriverStatus)}
          className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Duty Statuses ({drivers.length})</option>
          <option value="On Trip">On Trip</option>
          <option value="Available">Available</option>
          <option value="Off Duty">Off Duty</option>
        </select>
      </section>

      {/* 2-Col Driver Directory Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl">
        {filteredDrivers.map((d) => (
          <article
            key={d.id}
            className="bg-surface border border-border rounded-md p-gutter-xl flex flex-col justify-between gap-gutter-lg hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md min-w-0">
                <ImageWithFallback
                  src={d.avatarUrl}
                  alt={d.name}
                  fallbackText={d.initials}
                  className="w-14 h-14 rounded-full object-cover border border-border-strong flex-shrink-0"
                  fallbackClassName="w-14 h-14 rounded-full bg-dark-navy text-on-dark-navy text-headline-md border border-border-strong flex-shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-headline text-headline-md text-dark-navy truncate">
                      {d.name}
                    </h4>
                    <span className="font-mono text-[11px] text-on-surface-variant">{d.id}</span>
                  </div>
                  <p className="font-mono text-[12px] text-on-surface-variant">
                    LTO: {d.licenseNumber} · {d.restrictions}
                  </p>
                  <p className="font-body text-[12px] text-on-surface-variant mt-0.5">{d.address}</p>
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-label-sm flex-shrink-0 ${
                  d.status === 'On Trip'
                    ? 'bg-warning-container text-on-warning-container'
                    : d.status === 'Available'
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-surface-subtle text-on-surface-variant'
                }`}
              >
                {d.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-gutter-md p-gutter-md rounded bg-background border border-border text-[12px]">
              <div>
                <span className="text-on-surface-variant block">Assigned Unit</span>
                <span className="font-mono font-semibold text-dark-navy">{d.assignedUnit}</span>
              </div>
              <div>
                <span className="text-on-surface-variant block">License Expiry</span>
                <span
                  className={`font-mono font-semibold ${
                    d.expirySoon ? 'text-danger' : 'text-dark-navy'
                  }`}
                >
                  {d.expiryDate}
                </span>
              </div>
              <div className="text-right">
                <span className="text-on-surface-variant block">Safety Score</span>
                <span className="font-mono font-semibold text-accent-green inline-flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  {d.safetyRating}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-gutter-sm border-t border-border">
              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-on-surface-variant">
                <Phone className="w-3.5 h-3.5" />
                {d.phone}
              </span>
              <div className="flex items-center gap-gutter-sm">
                {d.expirySoon && (
                  <button
                    type="button"
                    onClick={() => handleSendReminder(d.name)}
                    className="px-gutter-sm py-1.5 rounded bg-warning-container text-on-warning-container font-label text-label-md hover:opacity-90"
                  >
                    Remind
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedDriver(d)}
                  className="px-gutter-md py-1.5 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
                >
                  Manage
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Add Driver Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-lg bg-surface text-on-surface border border-border rounded-md shadow-xl p-gutter-xl"
          >
            <header className="flex items-start justify-between pb-gutter-md mb-gutter-md border-b border-border">
              <div>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  Enroll Fleet Driver
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Register a licensed professional driver and assign a fleet unit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleAddDriver} className="space-y-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Danilo Soriano"
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    LTO License Number
                  </label>
                  <input
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="e.g. N02-21-088412"
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Restriction Codes
                  </label>
                  <input
                    type="text"
                    value={restrictions}
                    onChange={(e) => setRestrictions(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Mobile (+63)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhMobile(e.target.value))}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Assigned Vehicle
                  </label>
                  <select
                    value={assignedUnit}
                    onChange={(e) => setAssignedUnit(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    <option value="Unassigned">Unassigned</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={`${v.unitNumber} · ${v.plateNumber}`}>
                        {v.unitNumber} · {v.plateNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Home Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Driver Portrait
                  </label>
                  <label className="flex items-center gap-2 rounded border border-dashed border-border-strong bg-background px-gutter-md py-gutter-sm text-body-sm cursor-pointer hover:bg-surface-subtle">
                    <Upload className="w-4 h-4" />
                    <span className="truncate">{avatarUrl ? 'Photo ready' : 'Upload photo'}</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                  </label>
                </div>
              </div>

              <footer className="flex justify-end gap-gutter-md pt-gutter-md border-t border-border">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  Save Driver
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Slide-over Manage Driver Drawer */}
      {selectedDriver && (
        <div
          className="fixed inset-0 z-50 bg-scrim/60 flex justify-end"
          onClick={() => setSelectedDriver(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface h-full border-l border-border shadow-2xl flex flex-col"
          >
            <header className="px-gutter-xl py-gutter-lg border-b border-border flex items-center justify-between">
              <div>
                <p className="font-mono text-label-md text-warning font-semibold">
                  {selectedDriver.id}
                </p>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  {selectedDriver.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDriver(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-gutter-xl space-y-gutter-lg">
              <div className="flex items-center gap-gutter-md">
                <ImageWithFallback
                  src={selectedDriver.avatarUrl}
                  alt={selectedDriver.name}
                  fallbackText={selectedDriver.initials}
                  className="w-16 h-16 rounded-full object-cover border border-border-strong"
                  fallbackClassName="w-16 h-16 rounded-full bg-dark-navy text-on-dark-navy text-headline-md"
                />
                <div>
                  <p className="font-mono text-body-sm text-dark-navy font-semibold">
                    {selectedDriver.licenseNumber}
                  </p>
                  <p className="text-body-sm text-on-surface-variant">
                    {selectedDriver.restrictions}
                  </p>
                  <p className="text-body-sm text-on-surface-variant">{selectedDriver.phone}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-background border border-border text-body-sm">
                <div>
                  <span className="text-[12px] text-on-surface-variant block">Assigned Unit</span>
                  <span className="font-mono font-semibold text-dark-navy">
                    {selectedDriver.assignedUnit}
                  </span>
                </div>
                <div>
                  <span className="text-[12px] text-on-surface-variant block">Trips Completed</span>
                  <span className="font-mono font-semibold text-dark-navy tabular-nums">
                    {selectedDriver.tripsCompleted}
                  </span>
                </div>
                <div>
                  <span className="text-[12px] text-on-surface-variant block">License Expiry</span>
                  <span className="font-mono text-dark-navy">{selectedDriver.expiryDate}</span>
                </div>
                <div>
                  <span className="text-[12px] text-on-surface-variant block">Safety Rating</span>
                  <span className="font-mono font-semibold text-accent-green">
                    {selectedDriver.safetyRating}
                  </span>
                </div>
              </div>

              <div>
                <p className="font-label text-label-md text-on-surface-variant mb-2">
                  Update Duty Status
                </p>
                <div className="grid grid-cols-3 gap-gutter-sm">
                  {(['Available', 'On Trip', 'Off Duty'] as DriverStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(selectedDriver, st)}
                      className={`py-2 rounded border font-label text-label-md transition-colors ${
                        selectedDriver.status === st
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface text-on-surface border-border-strong hover:bg-surface-subtle'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
