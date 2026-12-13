import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Plus,
  Receipt,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { Expense, ExpenseCategory, ExpenseStatus } from '../types/fleet';

export const ExpensesPage: React.FC = () => {
  const { expenses, setExpenses, currentUser, confirmAction, showToast, recordAudit } = useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ExpenseStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailExp, setDetailExp] = useState<Expense | null>(null);

  // Record Expense Form
  const [category, setCategory] = useState<ExpenseCategory>('Toll & RFID');
  const [account, setAccount] = useState('Easytrip NLEX Corporate');
  const [unitOrRef, setUnitOrRef] = useState('FL-021 · NBF 9034');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('2500');

  const totalLedger = expenses.reduce((acc, e) => acc + e.amount, 0);
  const approvedTotal = expenses
    .filter((e) => e.status === 'Approved')
    .reduce((acc, e) => acc + e.amount, 0);
  const pendingCount = expenses.filter((e) => e.status === 'Pending').length;

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((e) => {
      const matchesQ =
        !q ||
        e.id.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.unitOrRef.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q);
      const matchesS = statusFilter === 'ALL' || e.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [expenses, searchQuery, statusFilter]);

  const handleRecordExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = 904 + expenses.length;
    const newExp: Expense = {
      id: `EXP-2026-${nextNum}`,
      date: 'Dec 13, 2026',
      category,
      account,
      unitOrRef: unitOrRef.trim(),
      description: description.trim(),
      amount: Number(amount) || 0,
      submittedBy: currentUser.name,
      status: 'Pending',
    };
    setExpenses((prev) => [newExp, ...prev]);
    recordAudit('Expenses', 'Recorded Expense Voucher', `${newExp.id} · ₱${newExp.amount}`, 'Notice');
    showToast('success', 'Expense Voucher Recorded', `${newExp.id} submitted for approval.`);
    setDescription('');
    setModalOpen(false);
  };

  const handleApprove = (exp: Expense) => {
    confirmAction({
      title: `Approve Voucher ${exp.id}?`,
      message: `Authorize ₱${exp.amount.toLocaleString()} charge under ${exp.account} for ${exp.description}.`,
      confirmLabel: 'Approve Voucher',
      onConfirm: () => {
        setExpenses((prev) =>
          prev.map((item) => (item.id === exp.id ? { ...item, status: 'Approved' } : item))
        );
        if (detailExp?.id === exp.id) setDetailExp({ ...exp, status: 'Approved' });
        recordAudit('Expenses', 'Approved Cost Voucher', `${exp.id} · ₱${exp.amount}`, 'Info');
        showToast('success', 'Voucher Approved', `${exp.id} posted to fleet cost ledger.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Expenses &amp; Fleet Cost Ledger
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Audit toll RFID loads (Easytrip / Autosweep), driver allowances, parts, and LTO permits.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Record Expense</span>
        </button>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Total Ledger</span>
            <Receipt className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            ₱{totalLedger.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {expenses.length} recorded vouchers
          </p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Approved Spend</span>
            <CheckCircle2 className="w-4 h-4 text-accent-green" />
          </div>
          <p className="font-headline text-display-lg-mobile text-accent-green mt-gutter-md font-mono tabular-nums">
            ₱{approvedTotal.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Cleared for posting</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Pending Approval</span>
            <Wallet className="w-4 h-4 text-warning" />
          </div>
          <p className="font-headline text-display-lg-mobile text-warning mt-gutter-md tabular-nums">
            {pendingCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Awaiting sign-off</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">RFID Balances</span>
            <CreditCard className="w-4 h-4 text-dark-navy" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            ₱28,400
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Easytrip &amp; Autosweep pool
          </p>
        </article>
      </section>

      {/* Monthly Breakdown + Toll Accounts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Cost Breakdown by Category
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { cat: 'Parts & Repair', pct: 58, val: '₱14,800', bar: 'bg-warning' },
              { cat: 'Toll & RFID Loads', pct: 19, val: '₱4,850', bar: 'bg-primary' },
              { cat: 'Permits & LTO', pct: 13, val: '₱3,250', bar: 'bg-danger' },
              { cat: 'Driver Allowances', pct: 10, val: '₱2,400', bar: 'bg-accent-green' },
            ].map((c) => (
              <div key={c.cat}>
                <div className="flex justify-between text-body-sm mb-1">
                  <span className="font-medium text-dark-navy">{c.cat}</span>
                  <span className="font-mono font-semibold text-dark-navy">{c.val}</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                  <div className={`h-full ${c.bar} rounded-full`} style={{ width: `${c.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Toll &amp; Allowance Accounts
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { name: 'Easytrip NLEX Corporate', sub: '14 active tags', bal: '₱16,200' },
              { name: 'Autosweep SLEX / Skyway', sub: '14 active tags', bal: '₱12,200' },
              { name: 'Operations Petty Cash', sub: 'Valenzuela Dispatch Desk', bal: '₱24,500' },
            ].map((acc) => (
              <div
                key={acc.name}
                className="p-gutter-md rounded bg-background border border-border flex items-center justify-between"
              >
                <div>
                  <p className="font-title text-title-sm text-dark-navy">{acc.name}</p>
                  <p className="text-[12px] text-on-surface-variant">{acc.sub}</p>
                </div>
                <span className="font-mono font-semibold text-dark-navy">{acc.bal}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Expense Vouchers Table */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search voucher, description, or unit..."
              className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ExpenseStatus)}
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
          >
            <option value="ALL">All Vouchers ({expenses.length})</option>
            <option value="Pending">Pending Approval</option>
            <option value="Approved">Approved</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Voucher / Date</th>
                <th className="px-gutter-lg py-gutter-md">Category &amp; Account</th>
                <th className="px-gutter-lg py-gutter-md">Description &amp; Ref</th>
                <th className="px-gutter-lg py-gutter-md text-right">Amount</th>
                <th className="px-gutter-lg py-gutter-md">Status</th>
                <th className="px-gutter-xl py-gutter-md text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-background/60">
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-mono font-semibold text-dark-navy">{exp.id}</p>
                    <p className="text-[12px] text-on-surface-variant">{exp.date}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-medium text-dark-navy">{exp.category}</p>
                    <p className="text-[12px] text-on-surface-variant">{exp.account}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="text-dark-navy">{exp.description}</p>
                    <p className="font-mono text-[12px] text-on-surface-variant">{exp.unitOrRef}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md text-right font-mono font-semibold tabular-nums">
                    ₱{exp.amount.toLocaleString()}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        exp.status === 'Approved'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {exp.status}
                    </span>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailExp(exp)}
                        className="px-2.5 py-1 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md"
                      >
                        Details
                      </button>
                      {exp.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(exp)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-accent-green text-on-success font-label text-label-md"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve</span>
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

      {/* Record Expense Modal */}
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
                <h3 className="font-headline text-headline-md text-dark-navy">
                  Record Expense Voucher
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Submit toll, repair, allowance, or permit charges for verification.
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

            <form onSubmit={handleRecordExpense} className="space-y-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    <option value="Toll & RFID">Toll &amp; RFID</option>
                    <option value="Driver Allowance">Driver Allowance</option>
                    <option value="Parts & Repair">Parts &amp; Repair</option>
                    <option value="Permits & LTO">Permits &amp; LTO</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Funding Account
                  </label>
                  <input
                    type="text"
                    required
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Unit / Reference
                  </label>
                  <input
                    type="text"
                    required
                    value={unitOrRef}
                    onChange={(e) => setUnitOrRef(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Amount (₱)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Voucher Description
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Autosweep SLEX Batangas Toll Replenishment"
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
                  Submit Voucher
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailExp && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setDetailExp(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-md bg-surface border border-border rounded-md shadow-xl p-gutter-xl space-y-gutter-md"
          >
            <header className="flex items-start justify-between pb-gutter-md border-b border-border">
              <div>
                <p className="font-mono text-label-md text-warning font-semibold">{detailExp.id}</p>
                <h3 className="font-headline text-headline-md text-dark-navy">
                  {detailExp.category} Voucher
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailExp(null)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="space-y-2 text-body-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Account</span>
                <span>{detailExp.account}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Unit / Ref</span>
                <span className="font-mono">{detailExp.unitOrRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Submitted By</span>
                <span>{detailExp.submittedBy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Amount</span>
                <span className="font-mono font-semibold text-dark-navy">
                  ₱{detailExp.amount.toLocaleString()}
                </span>
              </div>
              <div className="p-gutter-md rounded bg-background border border-border">
                <p className="text-[12px] text-on-surface-variant mb-1">Description</p>
                <p>{detailExp.description}</p>
              </div>
            </div>
            <footer className="flex justify-end gap-2 pt-gutter-md border-t border-border">
              {detailExp.status === 'Pending' && (
                <button
                  type="button"
                  onClick={() => handleApprove(detailExp)}
                  className="px-gutter-lg py-gutter-sm rounded bg-accent-green text-on-success font-label text-label-lg"
                >
                  Approve Voucher
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailExp(null)}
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
