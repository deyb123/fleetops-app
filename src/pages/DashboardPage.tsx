import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  Fuel,
  Plus,
  RefreshCw,
  Route,
  Users,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';

export const DashboardPage: React.FC = () => {
  const {
    vehicles,
    drivers,
    trips,
    setTrips,
    fuelLogs,
    workOrders,
    activityLogs,
    bannerDismissed,
    dismissBanner,
    navigate,
    showToast,
    confirmAction,
    recordAudit,
    setFocusedUnit,
  } = useFleet();

  const [refreshing, setRefreshing] = useState(false);

  const fleetCounts = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter((v) => v.status === 'Available').length;
    const inUse = vehicles.filter((v) => v.status === 'In Use').length;
    const maintenance = vehicles.filter((v) => v.status === 'Maintenance').length;
    return {
      total,
      available,
      inUse,
      maintenance,
      availPct: total ? Math.round((available / total) * 100) : 0,
      inUsePct: total ? Math.round((inUse / total) * 100) : 0,
      maintPct: total ? Math.round((maintenance / total) * 100) : 0,
    };
  }, [vehicles]);

  const activeDriversCount = drivers.filter((d) => d.status !== 'Off Duty').length;
  const ongoingTripsCount = trips.filter((t) => t.status === 'Ongoing').length;
  const monthlySpend = useMemo(() => {
    const fuelSum = fuelLogs.reduce((acc, f) => acc + f.totalAmount, 0);
    const maintSum = workOrders.reduce((acc, w) => acc + w.estimatedCost, 0);
    return fuelSum + maintSum;
  }, [fuelLogs, workOrders]);

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      showToast('success', 'Fleet Telemetry Synced', 'All live vehicle and dispatch counters refreshed.');
    }, 450);
  };

  const handleCompleteTrip = (tripId: string, unitNumber: string) => {
    confirmAction({
      title: `Complete Trip ${tripId}?`,
      message: `Confirm arrival and close active dispatch log for ${unitNumber}.`,
      confirmLabel: 'Mark Completed',
      onConfirm: () => {
        setTrips((prev) =>
          prev.map((t) =>
            t.id === tripId
              ? { ...t, status: 'Completed', progressPct: 100, eta: 'Arrived Just Now' }
              : t
          )
        );
        recordAudit('Trips', 'Completed Dispatch Trip', `${tripId} (${unitNumber})`, 'Info');
        showToast('success', 'Trip Completed', `${tripId} marked as completed.`);
      },
    });
  };

  const handleCancelTrip = (tripId: string, unitNumber: string) => {
    confirmAction({
      title: `Cancel Trip ${tripId}?`,
      message: `This will cancel the scheduled dispatch for ${unitNumber}.`,
      confirmLabel: 'Cancel Trip',
      variant: 'danger',
      onConfirm: () => {
        setTrips((prev) =>
          prev.map((t) => (t.id === tripId ? { ...t, status: 'Cancelled' } : t))
        );
        recordAudit('Trips', 'Cancelled Dispatch Trip', `${tripId} (${unitNumber})`, 'Notice');
        showToast('warning', 'Trip Cancelled', `${tripId} has been cancelled.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      {/* Page Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Fleet Operations Overview
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Real-time snapshot of Golden Choice Logistics units, active Luzon dispatches, and maintenance status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface text-on-surface border border-border-strong hover:bg-surface-subtle font-label text-label-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('vehicles')}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register Vehicle</span>
          </button>
        </div>
      </section>

      {/* Dismissible Warning Alert Banner */}
      {!bannerDismissed && (
        <div
          role="alert"
          className="rounded-md bg-warning-container border border-warning px-gutter-lg py-gutter-md flex items-start sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start sm:items-center gap-gutter-md">
            <AlertTriangle className="w-5 h-5 text-on-warning-container flex-shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <p className="font-title text-title-sm text-on-warning-container">
                Maintenance &amp; GPS Attention Required
              </p>
              <p className="font-body text-body-sm text-on-warning-container/90">
                Unit FL-008 (NBC 3319) has an overdue 10,000 km PMS and a 45-minute GPS signal timeout near Calamba SLEX.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm flex-shrink-0">
            <button
              type="button"
              onClick={() => navigate('maintenance')}
              className="px-gutter-md py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-dark-navy"
            >
              Inspect Queue
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss warning"
              className="w-7 h-7 rounded inline-flex items-center justify-center text-on-warning-container hover:bg-warning/20"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Total Vehicles</span>
            <span className="w-9 h-9 rounded bg-primary-container text-primary flex items-center justify-center">
              <Car className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {fleetCounts.total}
          </p>
          <p className="font-body text-body-sm text-accent-green mt-gutter-xs">
            {fleetCounts.available} available · {fleetCounts.inUse} on route
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Active Drivers</span>
            <span className="w-9 h-9 rounded bg-success-container text-on-success-container flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {activeDriversCount} / {drivers.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
            1 LTO renewal upcoming (Jan 2027)
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Ongoing Trips</span>
            <span className="w-9 h-9 rounded bg-warning-container text-on-warning-container flex items-center justify-center">
              <Route className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {ongoingTripsCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
            NLEX Clark &amp; SLEX Batangas corridors
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">
              Monthly Fuel &amp; Maint.
            </span>
            <span className="w-9 h-9 rounded bg-surface-subtle text-dark-navy flex items-center justify-center">
              <Fuel className="w-4 h-4" />
            </span>
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            ₱{monthlySpend.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
            Tracked diesel &amp; workshop ledger
          </p>
        </article>
      </section>

      {/* Fleet Status Overview + Recent Operations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        {/* Fleet Status Overview */}
        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-gutter-md border-b border-border">
              <div>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  Fleet Status Overview
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Real-time operational allocation
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('vehicles')}
                className="font-label text-label-md text-primary hover:underline"
              >
                View Registry →
              </button>
            </div>

            <div className="space-y-gutter-lg mt-gutter-lg">
              <div>
                <div className="flex items-center justify-between text-body-sm mb-1.5">
                  <span className="font-medium text-on-surface">In Use (Dispatched)</span>
                  <span className="font-mono font-semibold text-dark-navy tabular-nums">
                    {fleetCounts.inUse} units ({fleetCounts.inUsePct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full bg-warning rounded-full transition-all duration-300"
                    style={{ width: `${fleetCounts.inUsePct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-body-sm mb-1.5">
                  <span className="font-medium text-on-surface">Available at Depot</span>
                  <span className="font-mono font-semibold text-accent-green tabular-nums">
                    {fleetCounts.available} units ({fleetCounts.availPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full bg-accent-green rounded-full transition-all duration-300"
                    style={{ width: `${fleetCounts.availPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-body-sm mb-1.5">
                  <span className="font-medium text-on-surface">Under Maintenance</span>
                  <span className="font-mono font-semibold text-danger tabular-nums">
                    {fleetCounts.maintenance} units ({fleetCounts.maintPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                  <div
                    className="h-full bg-danger rounded-full transition-all duration-300"
                    style={{ width: `${fleetCounts.maintPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-gutter-xl pt-gutter-md border-t border-border flex items-center justify-between">
            <span className="font-body text-body-sm text-on-surface-variant">
              Valenzuela Main Hub · Ready for loading
            </span>
            <button
              type="button"
              onClick={() => navigate('gps')}
              className="px-gutter-md py-1.5 rounded border border-border-strong bg-background hover:bg-surface-subtle font-label text-label-md text-dark-navy"
            >
              Open Live Map
            </button>
          </div>
        </article>

        {/* Recent Operations Feed */}
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between pb-gutter-md border-b border-border">
            <div>
              <h3 className="font-headline text-headline-md text-dark-navy">Recent Operations</h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Latest verified system events and audit logs
              </p>
            </div>
            <button
              type="button"
              onClick={handleRefresh}
              className="px-gutter-md py-1.5 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
            >
              Check for updates
            </button>
          </div>

          <div className="divide-y divide-border mt-gutter-sm">
            {activityLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="py-gutter-md flex items-start justify-between gap-gutter-md"
              >
                <div className="flex items-start gap-gutter-md min-w-0">
                  <span
                    className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                      log.severity === 'Alert'
                        ? 'bg-danger'
                        : log.severity === 'Notice'
                        ? 'bg-warning'
                        : 'bg-accent-green'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-title text-title-sm text-dark-navy truncate">
                      {log.action}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant truncate">
                      {log.target} · by {log.actor}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[12px] text-on-surface-variant whitespace-nowrap flex-shrink-0">
                  {log.timestamp.split('·')[1]?.trim() || log.timestamp}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Recent Trips Table */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="px-gutter-xl py-gutter-lg border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-sm">
          <div>
            <h3 className="font-headline text-headline-md text-dark-navy">Recent Trips</h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Active and upcoming dispatch manifests across Luzon
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('trips')}
            className="font-label text-label-md text-primary hover:underline self-start sm:self-auto"
          >
            Manage All Dispatches →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Trip ID / Unit</th>
                <th className="px-gutter-lg py-gutter-md">Driver</th>
                <th className="px-gutter-lg py-gutter-md">Route Corridor</th>
                <th className="px-gutter-lg py-gutter-md">Schedule / ETA</th>
                <th className="px-gutter-lg py-gutter-md">Status</th>
                <th className="px-gutter-xl py-gutter-md text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {trips.map((trip) => (
                <tr key={trip.id} className="hover:bg-background/60 transition-colors">
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-mono text-mono-md font-semibold text-dark-navy">{trip.id}</p>
                    <p className="font-mono text-[12px] text-on-surface-variant">
                      {trip.unitNumber} · {trip.plateNumber}
                    </p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-medium text-on-surface">
                    {trip.driverName}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="text-dark-navy font-medium">
                      {trip.origin} → {trip.destination}
                    </p>
                    <p className="text-[12px] text-on-surface-variant">{trip.corridor}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-[12px] text-on-surface-variant tabular-nums">
                    <p>{trip.scheduleDate}</p>
                    <p className="text-dark-navy">{trip.eta}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                        trip.status === 'Ongoing'
                          ? 'bg-warning-container text-on-warning-container'
                          : trip.status === 'Completed'
                          ? 'bg-success-container text-on-success-container'
                          : trip.status === 'Cancelled'
                          ? 'bg-danger-container text-on-danger-container'
                          : 'bg-surface-subtle text-on-surface-variant'
                      }`}
                    >
                      {trip.status}
                    </span>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <div className="inline-flex items-center gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setFocusedUnit(trip.unitNumber);
                          navigate('gps');
                        }}
                        className="px-gutter-sm py-1 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
                      >
                        Track
                      </button>
                      {trip.status === 'Ongoing' && (
                        <button
                          type="button"
                          onClick={() => handleCompleteTrip(trip.id, trip.unitNumber)}
                          className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded bg-accent-green text-on-success hover:opacity-90 font-label text-label-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Complete</span>
                        </button>
                      )}
                      {trip.status === 'Scheduled' && (
                        <button
                          type="button"
                          onClick={() => handleCancelTrip(trip.id, trip.unitNumber)}
                          className="px-gutter-sm py-1 rounded border border-danger/30 text-danger hover:bg-danger-container font-label text-label-md"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
