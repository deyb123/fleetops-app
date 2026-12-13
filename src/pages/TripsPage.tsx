import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Plus,
  Route,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { Trip, TripStatus } from '../types/fleet';

export const TripsPage: React.FC = () => {
  const {
    trips,
    setTrips,
    vehicles,
    drivers,
    navigate,
    setFocusedUnit,
    confirmAction,
    showToast,
    recordAudit,
  } = useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TripStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);

  // Schedule Trip Form
  const [unitNumber, setUnitNumber] = useState(vehicles[0]?.unitNumber || 'FL-014');
  const [driverName, setDriverName] = useState(drivers[0]?.name || 'Mateo Santos');
  const [origin, setOrigin] = useState('Valenzuela Depot');
  const [destination, setDestination] = useState('');
  const [corridor, setCorridor] = useState('NLEX Northbound');
  const [cargoSummary, setCargoSummary] = useState('');
  const [scheduleDate, setScheduleDate] = useState('Dec 14, 2026 · 06:00 AM');
  const [distanceKm, setDistanceKm] = useState('85');

  const counts = useMemo(
    () => ({
      ongoing: trips.filter((t) => t.status === 'Ongoing').length,
      scheduled: trips.filter((t) => t.status === 'Scheduled').length,
      completed: trips.filter((t) => t.status === 'Completed').length,
      cancelled: trips.filter((t) => t.status === 'Cancelled').length,
    }),
    [trips]
  );

  const filteredTrips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trips.filter((t) => {
      const matchesQ =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.unitNumber.toLowerCase().includes(q) ||
        t.driverName.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q);
      const matchesS = statusFilter === 'ALL' || t.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [searchQuery, statusFilter, trips]);

  const handleScheduleTrip = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedVeh = vehicles.find((v) => v.unitNumber === unitNumber);
    const nextNum = 848 + trips.length;
    const newTrip: Trip = {
      id: `TRP-2026-0${nextNum}`,
      unitNumber,
      plateNumber: matchedVeh?.plateNumber || 'NGA 4821',
      driverName,
      origin: origin.trim(),
      destination: destination.trim(),
      corridor,
      cargoSummary: cargoSummary.trim() || 'General Cargo · Assorted',
      scheduleDate,
      eta: 'Scheduled Departure',
      distanceKm: Number(distanceKm) || 85,
      status: 'Scheduled',
      progressPct: 0,
      routePoints: [
        [34, 128],
        [92, 98],
        [154, 68],
        [214, 44],
      ],
    };
    setTrips((prev) => [newTrip, ...prev]);
    recordAudit('Trips', 'Scheduled New Dispatch', `${newTrip.id} · ${newTrip.destination}`, 'Notice');
    showToast('success', 'Trip Scheduled', `${newTrip.id} assigned to ${unitNumber}.`);
    setDestination('');
    setCargoSummary('');
    setModalOpen(false);
  };

  const handleCompleteTrip = (trip: Trip) => {
    confirmAction({
      title: `Complete Dispatch ${trip.id}?`,
      message: `Confirm delivery arrival at ${trip.destination} for ${trip.unitNumber}.`,
      confirmLabel: 'Complete Trip',
      onConfirm: () => {
        setTrips((prev) =>
          prev.map((t) =>
            t.id === trip.id
              ? { ...t, status: 'Completed', progressPct: 100, eta: 'Arrived Just Now' }
              : t
          )
        );
        if (selectedTrip?.id === trip.id) {
          setSelectedTrip({ ...trip, status: 'Completed', progressPct: 100, eta: 'Arrived Just Now' });
        }
        recordAudit('Trips', 'Completed Dispatch Trip', `${trip.id} (${trip.unitNumber})`, 'Info');
        showToast('success', 'Trip Completed', `${trip.id} logged as completed.`);
      },
    });
  };

  const handleCancelTrip = (trip: Trip) => {
    confirmAction({
      title: `Cancel Dispatch ${trip.id}?`,
      message: `Are you sure you want to cancel ${trip.origin} → ${trip.destination}?`,
      confirmLabel: 'Cancel Trip',
      variant: 'danger',
      onConfirm: () => {
        setTrips((prev) =>
          prev.map((t) => (t.id === trip.id ? { ...t, status: 'Cancelled' } : t))
        );
        if (selectedTrip?.id === trip.id) {
          setSelectedTrip({ ...trip, status: 'Cancelled' });
        }
        recordAudit('Trips', 'Cancelled Dispatch Trip', `${trip.id} (${trip.unitNumber})`, 'Notice');
        showToast('warning', 'Trip Cancelled', `${trip.id} has been cancelled.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      {/* Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Trips, Dispatch &amp; Routes
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Coordinate scheduled dispatches, inspect mini route corridors, and verify arrival milestones.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Trip</span>
        </button>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        {[
          { label: 'Ongoing', value: counts.ongoing, sub: 'Active on Luzon corridors', badge: 'text-warning' },
          { label: 'Scheduled', value: counts.scheduled, sub: 'Queued for dispatch', badge: 'text-primary' },
          { label: 'Completed', value: counts.completed, sub: 'Arrived & verified', badge: 'text-accent-green' },
          { label: 'Cancelled', value: counts.cancelled, sub: 'Voided manifests', badge: 'text-danger' },
        ].map((kpi) => (
          <article key={kpi.label} className="bg-surface border border-border rounded-md p-gutter-xl">
            <span className="font-label text-label-md text-on-surface-variant">{kpi.label}</span>
            <p className={`font-headline text-display-lg-mobile mt-gutter-sm tabular-nums ${kpi.badge}`}>
              {kpi.value}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">{kpi.sub}</p>
          </article>
        ))}
      </section>

      {/* Filter Bar */}
      <section className="bg-surface border border-border rounded-md p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search trip ID, unit, driver, or destination..."
            className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TripStatus)}
          className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Statuses ({trips.length})</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </section>

      {/* 2-Col Interactive Trip Route Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl">
        {filteredTrips.map((trip) => {
          const pathStr = trip.routePoints
            .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt[0]} ${pt[1]}`)
            .join(' ');
          const strokeColor =
            trip.status === 'Ongoing'
              ? '#D99B26'
              : trip.status === 'Completed'
              ? '#15803D'
              : trip.status === 'Cancelled'
              ? '#B91C1C'
              : '#141619';

          return (
            <article
              key={trip.id}
              className="bg-surface border border-border rounded-md overflow-hidden shadow-xs flex flex-col justify-between"
            >
              {/* Interactive Mini Route Map Preview */}
              <div
                onClick={() => {
                  setFocusedUnit(trip.unitNumber);
                  navigate('gps');
                }}
                title="Click to inspect unit on Live GPS Map"
                className="relative h-40 bg-background map-grid-bg border-b border-border cursor-pointer group overflow-hidden"
              >
                <svg className="w-full h-full" viewBox="0 0 250 160" preserveAspectRatio="none">
                  <path
                    d={pathStr}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="3.5"
                    strokeDasharray={trip.status === 'Scheduled' ? '6 4' : undefined}
                    strokeLinecap="round"
                  />
                  <circle
                    cx={trip.routePoints[0][0]}
                    cy={trip.routePoints[0][1]}
                    r="5"
                    fill="#141619"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <circle
                    cx={trip.routePoints[trip.routePoints.length - 1][0]}
                    cy={trip.routePoints[trip.routePoints.length - 1][1]}
                    r="6"
                    fill={strokeColor}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>

                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-dark-navy text-on-dark-navy font-mono text-[12px] font-semibold">
                    {trip.id}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface/95 border border-border font-mono text-[12px] text-dark-navy">
                    {trip.distanceKm} km
                  </span>
                </div>

                <span
                  className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                    trip.status === 'Ongoing'
                      ? 'bg-warning-container text-on-warning-container'
                      : trip.status === 'Completed'
                      ? 'bg-success-container text-on-success-container'
                      : trip.status === 'Cancelled'
                      ? 'bg-danger-container text-on-danger-container'
                      : 'bg-surface border border-border text-dark-navy'
                  }`}
                >
                  {trip.status}
                </span>

                <div className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded bg-surface/90 border border-border text-[11px] font-label text-dark-navy opacity-85 group-hover:opacity-100 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-warning" />
                  <span>Open in GPS Atlas</span>
                </div>
              </div>

              <div className="p-gutter-xl space-y-gutter-md">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-headline text-headline-md text-dark-navy">
                      {trip.origin} → {trip.destination}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                      {trip.corridor} · {trip.cargoSummary}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-gutter-md p-gutter-md rounded bg-background border border-border text-[12px]">
                  <div>
                    <span className="text-on-surface-variant block">Assigned Unit &amp; Driver</span>
                    <span className="font-semibold text-dark-navy">
                      {trip.unitNumber} · {trip.driverName}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-on-surface-variant block">ETA / Milestone</span>
                    <span className="font-mono text-dark-navy">{trip.eta}</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="text-on-surface-variant">Route Progress</span>
                    <span className="font-mono font-semibold text-dark-navy tabular-nums">
                      {trip.progressPct}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        trip.status === 'Completed'
                          ? 'bg-accent-green'
                          : trip.status === 'Cancelled'
                          ? 'bg-danger'
                          : 'bg-warning'
                      }`}
                      style={{ width: `${trip.progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-gutter-sm border-t border-border">
                  <span className="inline-flex items-center gap-1 font-mono text-[12px] text-on-surface-variant">
                    <Calendar className="w-3.5 h-3.5" />
                    {trip.scheduleDate}
                  </span>
                  <div className="flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedTrip(trip)}
                      className="px-gutter-sm py-1.5 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
                    >
                      Details
                    </button>
                    {trip.status === 'Ongoing' && (
                      <button
                        type="button"
                        onClick={() => handleCompleteTrip(trip)}
                        className="inline-flex items-center gap-1 px-gutter-sm py-1.5 rounded bg-accent-green text-on-success font-label text-label-md"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Complete</span>
                      </button>
                    )}
                    {(trip.status === 'Ongoing' || trip.status === 'Scheduled') && (
                      <button
                        type="button"
                        onClick={() => handleCancelTrip(trip)}
                        className="px-gutter-sm py-1.5 rounded border border-danger/30 text-danger hover:bg-danger-container font-label text-label-md"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Schedule Trip Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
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
                  Schedule New Dispatch Trip
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Assign a fleet vehicle, driver, and destination corridor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleScheduleTrip} className="space-y-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Vehicle Unit
                  </label>
                  <select
                    value={unitNumber}
                    onChange={(e) => setUnitNumber(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.unitNumber}>
                        {v.unitNumber} · {v.plateNumber}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Assigned Driver
                  </label>
                  <select
                    value={driverName}
                    onChange={(e) => setDriverName(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    {drivers.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Origin Hub
                  </label>
                  <input
                    type="text"
                    required
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Destination
                  </label>
                  <input
                    type="text"
                    required
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. San Fernando Hub, Pampanga"
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Expressway Corridor
                  </label>
                  <select
                    value={corridor}
                    onChange={(e) => setCorridor(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    <option>NLEX Northbound</option>
                    <option>SLEX · STAR Tollway</option>
                    <option>CALAX · Cavite-Laguna</option>
                    <option>Metro Manila · C5 Loop</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Distance (km)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Cargo Manifest Summary
                  </label>
                  <input
                    type="text"
                    value={cargoSummary}
                    onChange={(e) => setCargoSummary(e.target.value)}
                    placeholder="e.g. Dry Goods · 240 Cartons"
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Dispatch Schedule
                  </label>
                  <input
                    type="text"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
              </div>
              <footer className="flex justify-end gap-gutter-md pt-gutter-md border-t border-border">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  Dispatch Trip
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Slide-over Trip Details Drawer */}
      {selectedTrip && (
        <div
          className="fixed inset-0 z-50 bg-scrim/60 flex justify-end"
          onClick={() => setSelectedTrip(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface h-full border-l border-border shadow-2xl flex flex-col"
          >
            <header className="px-gutter-xl py-gutter-lg border-b border-border flex items-center justify-between">
              <div>
                <p className="font-mono text-label-md text-warning font-semibold">
                  {selectedTrip.id}
                </p>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  {selectedTrip.origin} → {selectedTrip.destination}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrip(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="p-gutter-xl space-y-gutter-lg flex-1 overflow-y-auto">
              <div className="p-gutter-md rounded bg-background border border-border space-y-2 text-body-sm">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Unit</span>
                  <span className="font-mono font-semibold text-dark-navy">
                    {selectedTrip.unitNumber} · {selectedTrip.plateNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Driver</span>
                  <span className="font-semibold text-dark-navy">{selectedTrip.driverName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Corridor</span>
                  <span className="text-dark-navy">{selectedTrip.corridor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Distance</span>
                  <span className="font-mono text-dark-navy">{selectedTrip.distanceKm} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Cargo</span>
                  <span className="text-dark-navy">{selectedTrip.cargoSummary}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setFocusedUnit(selectedTrip.unitNumber);
                  setSelectedTrip(null);
                  navigate('gps');
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded bg-primary text-on-primary font-label text-label-lg"
              >
                <Truck className="w-4 h-4" />
                <span>Inspect Live GPS Track</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
