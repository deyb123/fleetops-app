import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  PackageCheck,
  Plus,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { Waybill, WaybillStatus } from '../types/fleet';

export const DeliveriesPage: React.FC = () => {
  const { waybills, setWaybills, vehicles, drivers, confirmAction, showToast, recordAudit } =
    useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | WaybillStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailWaybill, setDetailWaybill] = useState<Waybill | null>(null);

  // Form
  const [unitNumber, setUnitNumber] = useState(vehicles[0]?.unitNumber || 'FL-014');
  const [driverName, setDriverName] = useState(drivers[0]?.name || 'Mateo Santos');
  const [customer, setCustomer] = useState('');
  const [destination, setDestination] = useState('');
  const [cartons, setCartons] = useState('250');
  const [weightKg, setWeightKg] = useState('3400');

  const deliveredCount = waybills.filter((w) => w.status === 'Delivered').length;
  const pendingPodCount = waybills.filter((w) => w.status === 'Pending POD').length;
  const totalCartons = waybills.reduce((acc, w) => acc + w.cartons, 0);

  const filteredWaybills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return waybills.filter((w) => {
      const matchesQ =
        !q ||
        w.id.toLowerCase().includes(q) ||
        w.customer.toLowerCase().includes(q) ||
        w.destination.toLowerCase().includes(q) ||
        w.unitNumber.toLowerCase().includes(q);
      const matchesS = statusFilter === 'ALL' || w.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [searchQuery, statusFilter, waybills]);

  const handleCreateWaybill = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = 4410 + waybills.length;
    const newWb: Waybill = {
      id: `WB-2026-${nextNum}`,
      tripId: 'TRP-2026-0847',
      unitNumber,
      driverName,
      customer: customer.trim(),
      destination: destination.trim(),
      cartons: Number(cartons) || 0,
      weightKg: Number(weightKg) || 0,
      dispatchDate: 'Dec 13, 2026',
      status: 'Dispatched',
    };
    setWaybills((prev) => [newWb, ...prev]);
    recordAudit('Deliveries', 'Issued Cargo Waybill', `${newWb.id} · ${newWb.customer}`, 'Notice');
    showToast('success', 'Waybill Created', `${newWb.id} assigned to ${unitNumber}.`);
    setCustomer('');
    setDestination('');
    setModalOpen(false);
  };

  const handleMarkDelivered = (wb: Waybill) => {
    confirmAction({
      title: `Confirm Proof of Delivery for ${wb.id}?`,
      message: `Verify customer sign-off for ${wb.cartons} cartons delivered to ${wb.customer}.`,
      confirmLabel: 'Confirm POD',
      onConfirm: () => {
        const stamp = 'Dec 13, 2026 · Just Now';
        setWaybills((prev) =>
          prev.map((item) =>
            item.id === wb.id
              ? {
                  ...item,
                  status: 'Delivered',
                  receivedBy: 'Consignee Receiving Clerk',
                  deliveredAt: stamp,
                }
              : item
          )
        );
        if (detailWaybill?.id === wb.id) {
          setDetailWaybill({
            ...wb,
            status: 'Delivered',
            receivedBy: 'Consignee Receiving Clerk',
            deliveredAt: stamp,
          });
        }
        recordAudit('Deliveries', 'Confirmed POD Sign-Off', `${wb.id} · ${wb.customer}`, 'Info');
        showToast('success', 'POD Verified', `${wb.id} marked as Delivered.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Deliveries, Waybills &amp; POD
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Manage consignment waybills, carton counts, and Proof of Delivery (POD) customer sign-offs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Waybill</span>
        </button>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Active Waybills</span>
            <PackageCheck className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {waybills.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Current dispatch batch</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Delivered (POD)</span>
            <CheckCircle2 className="w-4 h-4 text-accent-green" />
          </div>
          <p className="font-headline text-display-lg-mobile text-accent-green mt-gutter-md tabular-nums">
            {deliveredCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Signed &amp; archived</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Pending POD</span>
            <ClipboardCheck className="w-4 h-4 text-warning" />
          </div>
          <p className="font-headline text-display-lg-mobile text-warning mt-gutter-md tabular-nums">
            {pendingPodCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Awaiting bay sign-off</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Total Cargo Volume</span>
            <Truck className="w-4 h-4 text-dark-navy" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            {totalCartons.toLocaleString()} ctns
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Across Luzon hubs</p>
        </article>
      </section>

      {/* Regional Delivery Volume + POD Verification Mix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Regional Delivery Volume
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { region: 'Central Luzon (Clark / Pampanga / Subic)', pct: 46, ctns: '630 cartons' },
              { region: 'CALABARZON (Batangas Port / Laguna)', pct: 38, ctns: '605 cartons' },
              { region: 'Metro Manila (Valenzuela / C5 / Port Area)', pct: 16, ctns: '240 cartons' },
            ].map((r) => (
              <div key={r.region}>
                <div className="flex justify-between text-body-sm mb-1">
                  <span className="font-medium text-dark-navy">{r.region}</span>
                  <span className="font-mono text-on-surface-variant">{r.ctns}</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            POD Verification Mix
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { label: 'Signed Paper Waybill + Photo', count: '68%', tone: 'text-accent-green' },
              { label: 'Warehouse Stamp + Receiving Log', count: '24%', tone: 'text-dark-navy' },
              { label: 'Pending Port Gate Release', count: '8%', tone: 'text-warning' },
            ].map((m) => (
              <div
                key={m.label}
                className="p-gutter-md rounded bg-background border border-border flex items-center justify-between"
              >
                <span className="font-title text-title-sm text-dark-navy">{m.label}</span>
                <span className={`font-mono font-semibold ${m.tone}`}>{m.count}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Active Waybills Table */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search waybill ID, consignee, or destination..."
              className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | WaybillStatus)}
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
          >
            <option value="ALL">All Waybills ({waybills.length})</option>
            <option value="In Transit">In Transit</option>
            <option value="Pending POD">Pending POD</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Waybill / Trip</th>
                <th className="px-gutter-lg py-gutter-md">Consignee &amp; Destination</th>
                <th className="px-gutter-lg py-gutter-md">Unit / Driver</th>
                <th className="px-gutter-lg py-gutter-md text-right">Load</th>
                <th className="px-gutter-lg py-gutter-md">Status</th>
                <th className="px-gutter-xl py-gutter-md text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {filteredWaybills.map((wb) => (
                <tr key={wb.id} className="hover:bg-background/60">
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-mono font-semibold text-dark-navy">{wb.id}</p>
                    <p className="font-mono text-[12px] text-on-surface-variant">{wb.tripId}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-medium text-dark-navy">{wb.customer}</p>
                    <p className="text-[12px] text-on-surface-variant">{wb.destination}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-mono text-dark-navy">{wb.unitNumber}</p>
                    <p className="text-[12px] text-on-surface-variant">{wb.driverName}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right font-mono tabular-nums">
                    <p>{wb.cartons} ctns</p>
                    <p className="text-[12px] text-on-surface-variant">{wb.weightKg.toLocaleString()} kg</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        wb.status === 'Delivered'
                          ? 'bg-success-container text-on-success-container'
                          : wb.status === 'Pending POD'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-surface-subtle text-dark-navy'
                      }`}
                    >
                      {wb.status}
                    </span>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailWaybill(wb)}
                        className="px-2.5 py-1 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md"
                      >
                        {wb.status === 'Delivered' ? 'View POD' : 'Details'}
                      </button>
                      {wb.status !== 'Delivered' && (
                        <button
                          type="button"
                          onClick={() => handleMarkDelivered(wb)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent-green text-on-success font-label text-label-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Delivered</span>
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

      {/* Create Waybill Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-lg bg-surface border border-border rounded-md shadow-xl p-gutter-xl"
          >
            <header className="flex items-start justify-between pb-gutter-md mb-gutter-md border-b border-border">
              <div>
                <h3 className="font-headline text-headline-md text-dark-navy">Create Waybill</h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Issue a new cargo manifest for consignee delivery.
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

            <form onSubmit={handleCreateWaybill} className="space-y-gutter-md">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Customer / Consignee
                </label>
                <input
                  type="text"
                  required
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="e.g. Metro Retail Distributors Inc."
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Drop-off Destination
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Assigned Unit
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
                    Cartons
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={cartons}
                    onChange={(e) => setCartons(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Total Weight (kg)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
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
                  Issue Waybill
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Waybill / POD Detail Modal */}
      {detailWaybill && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setDetailWaybill(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-md bg-surface border border-border rounded-md shadow-xl p-gutter-xl space-y-gutter-md"
          >
            <header className="flex items-start justify-between pb-gutter-md border-b border-border">
              <div>
                <p className="font-mono text-label-md text-warning font-semibold">
                  {detailWaybill.id}
                </p>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  {detailWaybill.customer}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailWaybill(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="space-y-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Destination</span>
                <span className="text-right font-medium">{detailWaybill.destination}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Unit / Driver</span>
                <span className="font-mono">
                  {detailWaybill.unitNumber} · {detailWaybill.driverName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Cargo Load</span>
                <span className="font-mono">
                  {detailWaybill.cartons} ctns ({detailWaybill.weightKg.toLocaleString()} kg)
                </span>
              </div>
              {detailWaybill.status === 'Delivered' && (
                <div className="p-gutter-md rounded bg-success-container text-on-success-container mt-2">
                  <p className="font-title text-title-sm">POD Verified &amp; Signed</p>
                  <p className="text-[12px] mt-0.5">
                    Received by: {detailWaybill.receivedBy || 'Consignee'} ·{' '}
                    {detailWaybill.deliveredAt}
                  </p>
                </div>
              )}
            </div>
            <footer className="flex justify-end gap-2 pt-gutter-md border-t border-border">
              {detailWaybill.status !== 'Delivered' && (
                <button
                  type="button"
                  onClick={() => handleMarkDelivered(detailWaybill)}
                  className="px-gutter-lg py-gutter-sm rounded bg-accent-green text-on-success font-label text-label-lg"
                >
                  Mark Delivered
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailWaybill(null)}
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
