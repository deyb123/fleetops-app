import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Fuel,
  Gauge,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { FuelLog, FuelStatus } from '../types/fleet';

export const FuelManagementPage: React.FC = () => {
  const { fuelLogs, setFuelLogs, vehicles, drivers, confirmAction, showToast, recordAudit } =
    useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FuelStatus>('ALL');
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [detailLog, setDetailLog] = useState<FuelLog | null>(null);

  // Form state
  const [unitNumber, setUnitNumber] = useState(vehicles[0]?.unitNumber || 'FL-014');
  const [driverName, setDriverName] = useState(drivers[0]?.name || 'Mateo Santos');
  const [station, setStation] = useState('Petron NLEX Bocaue');
  const [fleetCard, setFleetCard] = useState<FuelLog['fleetCard']>('Petron Fleet');
  const [liters, setLiters] = useState('120');
  const [totalAmount, setTotalAmount] = useState('7260');
  const [odometer, setOdometer] = useState('48450');

  const pendingCount = fuelLogs.filter((f) => f.status === 'Pending').length;
  const totalSpend = fuelLogs.reduce((acc, f) => acc + f.totalAmount, 0);
  const totalLiters = fuelLogs.reduce((acc, f) => acc + f.liters, 0);
  const avgEfficiency = useMemo(() => {
    if (fuelLogs.length === 0) return '0.0';
    const sum = fuelLogs.reduce((acc, f) => acc + f.efficiencyKmL, 0);
    return (sum / fuelLogs.length).toFixed(1);
  }, [fuelLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fuelLogs.filter((f) => {
      const matchesQ =
        !q ||
        f.id.toLowerCase().includes(q) ||
        f.unitNumber.toLowerCase().includes(q) ||
        f.station.toLowerCase().includes(q) ||
        f.driverName.toLowerCase().includes(q);
      const matchesS = statusFilter === 'ALL' || f.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [fuelLogs, searchQuery, statusFilter]);

  const pricePerLiter = useMemo(() => {
    const l = Number(liters);
    const a = Number(totalAmount);
    if (!l || !a) return '0.00';
    return (a / l).toFixed(2);
  }, [liters, totalAmount]);

  const handleLogFuel = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedVeh = vehicles.find((v) => v.unitNumber === unitNumber);
    const nextNum = 413 + fuelLogs.length;
    const newLog: FuelLog = {
      id: `FLR-2026-${nextNum}`,
      date: 'Dec 13, 2026',
      unitNumber,
      plateNumber: matchedVeh?.plateNumber || 'NGA 4821',
      driverName,
      station: station.trim(),
      fleetCard,
      liters: Number(liters) || 0,
      totalAmount: Number(totalAmount) || 0,
      odometer: Number(odometer) || 0,
      efficiencyKmL: 6.3,
      status: 'Pending',
    };
    setFuelLogs((prev) => [newLog, ...prev]);
    recordAudit('Fuel', 'Logged Diesel Refill Voucher', `${newLog.id} · ₱${newLog.totalAmount}`, 'Notice');
    showToast('success', 'Fuel Refill Logged', `${newLog.id} saved and queued for receipt verification.`);
    setLogModalOpen(false);
  };

  const handleVerify = (log: FuelLog) => {
    confirmAction({
      title: `Verify Receipt ${log.id}?`,
      message: `Confirm ${log.liters} L diesel purchase (₱${log.totalAmount.toLocaleString()}) at ${log.station} via ${log.fleetCard}.`,
      confirmLabel: 'Verify Receipt',
      onConfirm: () => {
        setFuelLogs((prev) =>
          prev.map((item) => (item.id === log.id ? { ...item, status: 'Verified' } : item))
        );
        if (detailLog?.id === log.id) setDetailLog({ ...log, status: 'Verified' });
        recordAudit('Fuel', 'Verified Fuel Receipt', `${log.id} (${log.unitNumber})`, 'Info');
        showToast('success', 'Receipt Verified', `${log.id} reconciled with fleet card statement.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      {/* Header Row */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Fuel Management &amp; Consumption
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Track diesel refills, Petron/Shell/Caltex fleet card receipts, and km/L unit efficiency.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setLogModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Log Fuel Refill</span>
        </button>
      </section>

      {/* Pending Receipts Banner */}
      {pendingCount > 0 && (
        <div
          role="alert"
          className="rounded-md bg-warning-container border border-warning px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start sm:items-center gap-gutter-md">
            <AlertTriangle className="w-5 h-5 text-on-warning-container flex-shrink-0" />
            <div>
              <p className="font-title text-title-sm text-on-warning-container">
                {pendingCount} Fuel Receipts Awaiting Verification
              </p>
              <p className="font-body text-body-sm text-on-warning-container/90">
                Cross-check pump odometer readings against Petron &amp; Caltex fleet card batches.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter('Pending')}
            className="px-gutter-md py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-dark-navy self-start sm:self-auto"
          >
            Review Pending
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Monthly Diesel Spend</span>
            <Fuel className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            ₱{totalSpend.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {totalLiters.toLocaleString()} L dispensed
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Fleet Avg Economy</span>
            <Gauge className="w-4 h-4 text-accent-green" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            {avgEfficiency} km/L
          </p>
          <p className="font-body text-body-sm text-accent-green mt-1">
            Above 6.0 km/L target benchmark
          </p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Pending Receipts</span>
            <AlertTriangle className="w-4 h-4 text-warning" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {pendingCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Requires audit sign-off</p>
        </article>

        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Fleet Card Mix</span>
            <CreditCard className="w-4 h-4 text-dark-navy" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            3 Cards
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Petron · Shell · Caltex StarCard
          </p>
        </article>
      </section>

      {/* Unit Fuel Efficiency + Fleet Card Mix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between pb-gutter-md border-b border-border">
            <h3 className="font-headline text-headline-md text-dark-navy">
              Unit Fuel Efficiency vs 6.0 km/L Target
            </h3>
            <span className="font-mono text-[12px] text-on-surface-variant">Target: 6.0 km/L</span>
          </div>
          <div className="space-y-gutter-md mt-gutter-lg">
            {fuelLogs.slice(0, 4).map((f) => {
              const pct = Math.min(100, Math.round((f.efficiencyKmL / 8) * 100));
              const ok = f.efficiencyKmL >= 6.0;
              return (
                <div key={f.id}>
                  <div className="flex justify-between text-body-sm mb-1">
                    <span className="font-medium text-dark-navy">
                      {f.unitNumber} · {f.plateNumber}
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        ok ? 'text-accent-green' : 'text-danger'
                      }`}
                    >
                      {f.efficiencyKmL.toFixed(1)} km/L
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                    <div
                      className={`h-full rounded-full ${ok ? 'bg-accent-green' : 'bg-warning'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Fleet Card Accounts
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { name: 'Petron Fleet Card', share: '55% of volume', amount: '₱18,451' },
              { name: 'Shell Fleet Solutions', share: '24% of volume', amount: '₱8,012' },
              { name: 'Caltex StarCard Corporate', share: '21% of volume', amount: '₱7,139' },
            ].map((card) => (
              <div
                key={card.name}
                className="p-gutter-md rounded bg-background border border-border flex items-center justify-between"
              >
                <div>
                  <p className="font-title text-title-sm text-dark-navy">{card.name}</p>
                  <p className="text-[12px] text-on-surface-variant">{card.share}</p>
                </div>
                <span className="font-mono font-semibold text-dark-navy tabular-nums">
                  {card.amount}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Fuel Refill Ledger Table */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search receipt ID, unit, station, or driver..."
              className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | FuelStatus)}
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
          >
            <option value="ALL">All Receipts ({fuelLogs.length})</option>
            <option value="Pending">Pending Verification</option>
            <option value="Verified">Verified</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Ref ID / Date</th>
                <th className="px-gutter-lg py-gutter-md">Unit / Driver</th>
                <th className="px-gutter-lg py-gutter-md">Station &amp; Card</th>
                <th className="px-gutter-lg py-gutter-md text-right">Volume</th>
                <th className="px-gutter-lg py-gutter-md text-right">Amount</th>
                <th className="px-gutter-lg py-gutter-md">Status</th>
                <th className="px-gutter-xl py-gutter-md text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-background/60">
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-mono font-semibold text-dark-navy">{log.id}</p>
                    <p className="text-[12px] text-on-surface-variant">{log.date}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-mono font-medium text-dark-navy">
                      {log.unitNumber} · {log.plateNumber}
                    </p>
                    <p className="text-[12px] text-on-surface-variant">{log.driverName}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="text-dark-navy">{log.station}</p>
                    <p className="text-[12px] text-on-surface-variant">{log.fleetCard}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right font-mono tabular-nums">
                    {log.liters} L
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right font-mono font-semibold text-dark-navy tabular-nums">
                    ₱{log.totalAmount.toLocaleString()}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        log.status === 'Verified'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailLog(log)}
                        className="px-2.5 py-1 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md"
                      >
                        Details
                      </button>
                      {log.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleVerify(log)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent-green text-on-success font-label text-label-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verify</span>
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

      {/* Log Fuel Modal */}
      {logModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setLogModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-lg bg-surface border border-border rounded-md shadow-xl p-gutter-xl"
          >
            <header className="flex items-start justify-between pb-gutter-md mb-gutter-md border-b border-border">
              <div>
                <h3 className="font-headline text-headline-md text-dark-navy">Log Fuel Refill</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Enter diesel station receipt and pump odometer reading.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleLogFuel} className="space-y-gutter-md">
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
                    Driver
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
                    Fuel Station
                  </label>
                  <input
                    type="text"
                    required
                    value={station}
                    onChange={(e) => setStation(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Fleet Card
                  </label>
                  <select
                    value={fleetCard}
                    onChange={(e) => setFleetCard(e.target.value as FuelLog['fleetCard'])}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    <option value="Petron Fleet">Petron Fleet</option>
                    <option value="Shell Fleet">Shell Fleet</option>
                    <option value="Caltex StarCard">Caltex StarCard</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Liters Dispensed
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={liters}
                    onChange={(e) => setLiters(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Total Amount (₱)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
              </div>

              <div className="p-gutter-md rounded bg-background border border-border flex items-center justify-between text-body-sm">
                <span className="text-on-surface-variant">Computed Pump Rate</span>
                <span className="font-mono font-semibold text-dark-navy tabular-nums">
                  ₱{pricePerLiter} / L
                </span>
              </div>

              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Odometer Reading (km)
                </label>
                <input
                  type="number"
                  required
                  value={odometer}
                  onChange={(e) => setOdometer(e.target.value)}
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                />
              </div>

              <footer className="flex justify-end gap-gutter-md pt-gutter-md border-t border-border">
                <button
                  type="button"
                  onClick={() => setLogModalOpen(false)}
                  className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  Submit Fuel Log
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Fuel Detail Modal */}
      {detailLog && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setDetailLog(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-md bg-surface border border-border rounded-md shadow-xl p-gutter-xl space-y-gutter-md"
          >
            <header className="flex items-start justify-between pb-gutter-md border-b border-border">
              <div>
                <p className="font-mono text-label-md text-warning font-semibold">{detailLog.id}</p>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  Fuel Transaction Detail
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailLog(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="space-y-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Unit</span>
                <span className="font-mono font-semibold">
                  {detailLog.unitNumber} · {detailLog.plateNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Driver</span>
                <span>{detailLog.driverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Station</span>
                <span>{detailLog.station}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Fleet Card</span>
                <span>{detailLog.fleetCard}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Volume / Cost</span>
                <span className="font-mono font-semibold">
                  {detailLog.liters} L · ₱{detailLog.totalAmount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Odometer</span>
                <span className="font-mono">{detailLog.odometer.toLocaleString()} km</span>
              </div>
            </div>
            <footer className="flex justify-end gap-2 pt-gutter-md border-t border-border">
              {detailLog.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => handleVerify(detailLog)}
                  className="px-gutter-lg py-gutter-sm rounded bg-accent-green text-on-success font-label text-label-lg"
                >
                  Verify Receipt
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailLog(null)}
                className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};
