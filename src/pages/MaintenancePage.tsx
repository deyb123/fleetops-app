import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Play,
  Plus,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { WorkOrder, WorkOrderStatus } from '../types/fleet';

export const MaintenancePage: React.FC = () => {
  const { workOrders, setWorkOrders, vehicles, confirmAction, showToast, recordAudit } =
    useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | WorkOrderStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState<WorkOrder | null>(null);

  // Create Work Order Form
  const [unitNumber, setUnitNumber] = useState(vehicles[0]?.unitNumber || 'FL-014');
  const [serviceType, setServiceType] = useState('10,000 km Preventive Maintenance (PMS)');
  const [workshop, setWorkshop] = useState('Golden Choice Valenzuela Bay 1');
  const [scheduledDate, setScheduledDate] = useState('Dec 16, 2026');
  const [estimatedCost, setEstimatedCost] = useState('8500');
  const [mechanic, setMechanic] = useState('Engr. Noel Garcia');
  const [notes, setNotes] = useState('');

  const overdueCount = workOrders.filter((w) => w.status === 'Overdue').length;
  const inProgressCount = workOrders.filter((w) => w.status === 'In Progress').length;
  const scheduledCount = workOrders.filter((w) => w.status === 'Scheduled').length;
  const totalCost = workOrders.reduce((acc, w) => acc + w.estimatedCost, 0);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workOrders.filter((w) => {
      const matchesQ =
        !q ||
        w.id.toLowerCase().includes(q) ||
        w.unitNumber.toLowerCase().includes(q) ||
        w.serviceType.toLowerCase().includes(q) ||
        w.workshop.toLowerCase().includes(q);
      const matchesS = statusFilter === 'ALL' || w.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [searchQuery, statusFilter, workOrders]);

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedVeh = vehicles.find((v) => v.unitNumber === unitNumber);
    const nextNum = 119 + workOrders.length;
    const newOrder: WorkOrder = {
      id: `WO-2026-${nextNum}`,
      unitNumber,
      plateNumber: matchedVeh?.plateNumber || 'NGA 4821',
      serviceType: serviceType.trim(),
      workshop: workshop.trim(),
      scheduledDate,
      odometerAtService: matchedVeh?.odometer || 50000,
      estimatedCost: Number(estimatedCost) || 0,
      mechanic: mechanic.trim(),
      status: 'Scheduled',
      notes: notes.trim() || 'Routine scheduled inspection.',
    };
    setWorkOrders((prev) => [newOrder, ...prev]);
    recordAudit('Maintenance', 'Created Service Work Order', `${newOrder.id} · ${newOrder.unitNumber}`, 'Notice');
    showToast('success', 'Work Order Created', `${newOrder.id} scheduled for ${newOrder.unitNumber}.`);
    setNotes('');
    setModalOpen(false);
  };

  const handleStartService = (order: WorkOrder) => {
    confirmAction({
      title: `Start Service for ${order.id}?`,
      message: `Move ${order.unitNumber} (${order.serviceType}) into active workshop bay at ${order.workshop}.`,
      confirmLabel: 'Start Service',
      onConfirm: () => {
        setWorkOrders((prev) =>
          prev.map((w) => (w.id === order.id ? { ...w, status: 'In Progress' } : w))
        );
        recordAudit('Maintenance', 'Started Repair Work Order', `${order.id} (${order.unitNumber})`, 'Info');
        showToast('info', 'Service Started', `${order.id} is now In Progress.`);
      },
    });
  };

  const handleCompleteService = (order: WorkOrder) => {
    confirmAction({
      title: `Mark ${order.id} Completed?`,
      message: `Confirm service sign-off for ${order.unitNumber} and return unit to dispatch readiness.`,
      confirmLabel: 'Mark Done',
      onConfirm: () => {
        setWorkOrders((prev) =>
          prev.map((w) => (w.id === order.id ? { ...w, status: 'Completed' } : w))
        );
        if (detailOrder?.id === order.id) setDetailOrder({ ...order, status: 'Completed' });
        recordAudit('Maintenance', 'Completed Service Work Order', `${order.id} (${order.unitNumber})`, 'Info');
        showToast('success', 'Work Order Completed', `${order.id} marked done.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Maintenance, PMS &amp; Repairs
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Monitor 10,000 km preventive maintenance intervals, workshop bays, and repair cost orders.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Work Order</span>
        </button>
      </section>

      {/* Overdue Alert */}
      {overdueCount > 0 && (
        <div
          role="alert"
          className="rounded-md bg-danger-container border border-danger px-gutter-lg py-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start sm:items-center gap-gutter-md">
            <AlertTriangle className="w-5 h-5 text-on-danger-container flex-shrink-0" />
            <div>
              <p className="font-title text-title-sm text-on-danger-container">
                {overdueCount} Overdue Preventive Maintenance Order
              </p>
              <p className="font-body text-body-sm text-on-danger-container/90">
                Unit FL-008 has exceeded its 10,000 km oil &amp; brake inspection interval.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStatusFilter('Overdue')}
            className="px-gutter-md py-1.5 rounded bg-danger-dark text-on-danger-dark font-label text-label-md hover:opacity-90 self-start sm:self-auto"
          >
            Review Overdue
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Overdue PMS</span>
          <p className="font-headline text-display-lg-mobile text-danger mt-gutter-md tabular-nums">
            {overdueCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Immediate bay needed</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">In Workshop Bay</span>
          <p className="font-headline text-display-lg-mobile text-warning mt-gutter-md tabular-nums">
            {inProgressCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Active mechanical work</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Scheduled</span>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {scheduledCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Upcoming this week</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Est. Repair Ledger</span>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            ₱{totalCost.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Across {workOrders.length} orders</p>
        </article>
      </section>

      {/* PMS Readiness + Workshop Mix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            PMS Interval Readiness (10,000 km Threshold)
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { unit: 'FL-014 · NGA 4821', kmLeft: '8,200 km remaining', pct: 82, color: 'bg-accent-green' },
              { unit: 'FL-021 · NBF 9034', kmLeft: '5,400 km remaining', pct: 54, color: 'bg-primary' },
              { unit: 'FL-019 · NCU 7412', kmLeft: '2,100 km remaining', pct: 21, color: 'bg-warning' },
              { unit: 'FL-008 · NBC 3319', kmLeft: 'Overdue by 420 km', pct: 100, color: 'bg-danger' },
            ].map((row) => (
              <div key={row.unit}>
                <div className="flex justify-between text-body-sm mb-1">
                  <span className="font-mono font-medium text-dark-navy">{row.unit}</span>
                  <span className="text-on-surface-variant">{row.kmLeft}</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                  <div className={`h-full ${row.color} rounded-full`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Workshop &amp; Cost Mix
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { shop: 'Golden Choice Valenzuela Bays', orders: '2 active', spend: '₱21,700' },
              { shop: 'Isuzu Balintawak Service Center', orders: '1 overdue', spend: '₱18,500' },
              { shop: 'Bridgestone Truck Center', orders: '1 completed', spend: '₱4,200' },
            ].map((s) => (
              <div
                key={s.shop}
                className="p-gutter-md rounded bg-background border border-border flex items-center justify-between"
              >
                <div>
                  <p className="font-title text-title-sm text-dark-navy">{s.shop}</p>
                  <p className="text-[12px] text-on-surface-variant">{s.orders}</p>
                </div>
                <span className="font-mono font-semibold text-dark-navy">{s.spend}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Work Orders Table */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search work order, unit, service, or shop..."
              className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | WorkOrderStatus)}
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
          >
            <option value="ALL">All Statuses ({workOrders.length})</option>
            <option value="Overdue">Overdue</option>
            <option value="In Progress">In Progress</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Work Order / Date</th>
                <th className="px-gutter-lg py-gutter-md">Unit</th>
                <th className="px-gutter-lg py-gutter-md">Service &amp; Workshop</th>
                <th className="px-gutter-lg py-gutter-md text-right">Est. Cost</th>
                <th className="px-gutter-lg py-gutter-md">Status</th>
                <th className="px-gutter-xl py-gutter-md text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {filteredOrders.map((wo) => (
                <tr key={wo.id} className="hover:bg-background/60">
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-mono font-semibold text-dark-navy">{wo.id}</p>
                    <p className="text-[12px] text-on-surface-variant">{wo.scheduledDate}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono">
                    {wo.unitNumber} · {wo.plateNumber}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-medium text-dark-navy">{wo.serviceType}</p>
                    <p className="text-[12px] text-on-surface-variant">
                      {wo.workshop} · {wo.mechanic}
                    </p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right font-mono font-semibold tabular-nums">
                    ₱{wo.estimatedCost.toLocaleString()}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        wo.status === 'Completed'
                          ? 'bg-success-container text-on-success-container'
                          : wo.status === 'Overdue'
                          ? 'bg-danger-container text-on-danger-container'
                          : wo.status === 'In Progress'
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-surface-subtle text-on-surface-variant'
                      }`}
                    >
                      {wo.status}
                    </span>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailOrder(wo)}
                        className="px-2.5 py-1 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md"
                      >
                        Details
                      </button>
                      {(wo.status === 'Overdue' || wo.status === 'Scheduled') && (
                        <button
                          type="button"
                          onClick={() => handleStartService(wo)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-primary text-on-primary font-label text-label-md"
                        >
                          <Play className="w-3 h-3" />
                          <span>Start</span>
                        </button>
                      )}
                      {wo.status === 'In Progress' && (
                        <button
                          type="button"
                          onClick={() => handleCompleteService(wo)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent-green text-on-success font-label text-label-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Done</span>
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

      {/* Create Work Order Modal */}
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
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-warning" />
                <h3 className="font-headline text-headline-md text-dark-navy">
                  Create Service Work Order
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleCreateOrder} className="space-y-gutter-md">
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
                    Scheduled Date
                  </label>
                  <input
                    type="text"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Service Scope
                </label>
                <input
                  type="text"
                  required
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Workshop / Bay
                  </label>
                  <input
                    type="text"
                    required
                    value={workshop}
                    onChange={(e) => setWorkshop(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Estimated Cost (₱)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Lead Mechanic
                </label>
                <input
                  type="text"
                  value={mechanic}
                  onChange={(e) => setMechanic(e.target.value)}
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Inspection Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Parts needed or driver defect report..."
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                />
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
                  Create Order
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailOrder && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setDetailOrder(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-md bg-surface border border-border rounded-md shadow-xl p-gutter-xl space-y-gutter-md"
          >
            <header className="flex items-start justify-between pb-gutter-md border-b border-border">
              <div>
                <p className="font-mono text-label-md text-warning font-semibold">{detailOrder.id}</p>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  {detailOrder.serviceType}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="space-y-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Unit</span>
                <span className="font-mono font-semibold">
                  {detailOrder.unitNumber} · {detailOrder.plateNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Workshop</span>
                <span>{detailOrder.workshop}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Lead Mechanic</span>
                <span>{detailOrder.mechanic}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Estimated Cost</span>
                <span className="font-mono font-semibold">
                  ₱{detailOrder.estimatedCost.toLocaleString()}
                </span>
              </div>
              <div className="p-gutter-md rounded bg-background border border-border mt-2">
                <p className="text-[12px] text-on-surface-variant mb-1">Technical Notes</p>
                <p className="text-on-surface">{detailOrder.notes}</p>
              </div>
            </div>
            <footer className="flex justify-end gap-2 pt-gutter-md border-t border-border">
              {detailOrder.status !== 'Completed' && (
                <button
                  type="button"
                  onClick={() => handleCompleteService(detailOrder)}
                  className="px-gutter-lg py-gutter-sm rounded bg-accent-green text-on-success font-label text-label-lg"
                >
                  Mark Done
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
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
