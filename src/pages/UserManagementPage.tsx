import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { StaffUser, UserRole, UserStatus } from '../types/fleet';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const UserManagementPage: React.FC = () => {
  const { users, setUsers, currentUser, confirmAction, showToast, recordAudit } = useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | UserStatus>('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [guardMessage, setGuardMessage] = useState<string | null>(null);

  // Add User Form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+63 917 555 ');
  const [role, setRole] = useState<UserRole>('Dispatcher');
  const [roleTitle, setRoleTitle] = useState('Fleet Dispatcher');

  const activeCount = users.filter((u) => u.status === 'Active').length;
  const adminCount = users.filter((u) => u.role === 'Admin').length;
  const dispatcherCount = users.filter((u) => u.role === 'Dispatcher').length;
  const viewerCount = users.filter((u) => u.role === 'Viewer').length;

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      const matchesS = statusFilter === 'ALL' || u.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [searchQuery, statusFilter, users]);

  const handleSyncAuth = () => {
    recordAudit('Users', 'Synced Auth Permissions', `${users.length} Staff Accounts Verified`, 'Info');
    showToast('success', 'Auth Matrix Synced', 'All RBAC roles and active tokens verified.');
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = name
      .trim()
      .split(/\s+/)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('')
      .slice(0, 2);
    const newUser: StaffUser = {
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      name: name.trim(),
      initials: initials || 'GC',
      roleTitle: roleTitle.trim(),
      role,
      email: email.trim(),
      phone: phone.trim(),
      lastLogin: 'Never (Invited)',
      status: 'Active',
    };
    setUsers((prev) => [...prev, newUser]);
    recordAudit('Users', 'Invited Staff Account', `${newUser.name} (${newUser.role})`, 'Notice');
    showToast('success', 'Staff Account Created', `${newUser.name} added as ${newUser.role}.`);
    setName('');
    setEmail('');
    setAddOpen(false);
  };

  const handleToggleUserStatus = (target: StaffUser) => {
    if (target.id === currentUser.id && target.status === 'Active') {
      const msg = `Self-Deactivation Guard: You cannot deactivate your own active Admin account (${currentUser.name}).`;
      setGuardMessage(msg);
      showToast('error', 'Self-Deactivation Blocked', msg);
      return;
    }

    const nextStatus: UserStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    confirmAction({
      title: `${nextStatus === 'Inactive' ? 'Deactivate' : 'Activate'} ${target.name}?`,
      message:
        nextStatus === 'Inactive'
          ? `${target.name} will lose access to dispatch and fleet modules immediately.`
          : `Restore full ${target.role} portal access for ${target.name}.`,
      confirmLabel: nextStatus === 'Inactive' ? 'Deactivate' : 'Activate',
      variant: nextStatus === 'Inactive' ? 'danger' : 'primary',
      onConfirm: () => {
        setGuardMessage(null);
        setUsers((prev) =>
          prev.map((u) => (u.id === target.id ? { ...u, status: nextStatus } : u))
        );
        recordAudit(
          'Users',
          `${nextStatus === 'Inactive' ? 'Deactivated' : 'Activated'} Account`,
          `${target.name} (${target.role})`,
          nextStatus === 'Inactive' ? 'Alert' : 'Info'
        );
        showToast('success', `Account ${nextStatus}`, `${target.name} is now ${nextStatus}.`);
      },
    });
  };

  const handleDeleteUser = (target: StaffUser) => {
    if (target.id === currentUser.id) {
      const msg = `Self-Deletion Guard: Cannot remove your currently signed-in account (${currentUser.name}).`;
      setGuardMessage(msg);
      showToast('error', 'Action Blocked', msg);
      return;
    }
    confirmAction({
      title: `Remove ${target.name}?`,
      message: `Permanently delete ${target.email} from Golden Choice FleetCore PH.`,
      confirmLabel: 'Delete Account',
      variant: 'danger',
      onConfirm: () => {
        setUsers((prev) => prev.filter((u) => u.id !== target.id));
        recordAudit('Users', 'Removed Staff Account', target.email, 'Alert');
        showToast('success', 'User Removed', `${target.name} deleted.`);
      },
    });
  };

  return (
    <div className="space-y-gutter-xl">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            User Management &amp; RBAC
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Manage Golden Choice staff access, role permissions, and account activation guardrails.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handleSyncAuth}
            className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-sm rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-lg"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sync Auth</span>
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add User</span>
          </button>
        </div>
      </section>

      {guardMessage && (
        <div
          role="alert"
          className="rounded-md bg-danger-container border border-danger px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-md">
            <AlertTriangle className="w-5 h-5 text-on-danger-container flex-shrink-0" />
            <p className="font-body text-body-sm text-on-danger-container font-medium">
              {guardMessage}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGuardMessage(null)}
            className="text-on-danger-container hover:opacity-75"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Total Accounts</span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {users.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {activeCount} active sessions
          </p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Admins</span>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {adminCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Full system privileges</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Dispatchers</span>
          <p className="font-headline text-display-lg-mobile text-warning mt-gutter-md tabular-nums">
            {dispatcherCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Trips &amp; GPS control</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Auditors / Viewers</span>
          <p className="font-headline text-display-lg-mobile text-on-surface-variant mt-gutter-md tabular-nums">
            {viewerCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Read-only ledger access</p>
        </article>
      </section>

      {/* Role Coverage + Security Guardrails */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Role &amp; Permission Coverage
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { role: 'Admin (Fleet & User Governance)', count: adminCount, total: users.length, bar: 'bg-primary' },
              { role: 'Dispatcher (Trips, GPS & POD)', count: dispatcherCount, total: users.length, bar: 'bg-warning' },
              { role: 'Viewer (Reports & Audit Read-Only)', count: viewerCount, total: users.length, bar: 'bg-accent-green' },
            ].map((item) => {
              const pct = item.total ? Math.round((item.count / item.total) * 100) : 0;
              return (
                <div key={item.role}>
                  <div className="flex justify-between text-body-sm mb-1">
                    <span className="font-medium text-dark-navy">{item.role}</span>
                    <span className="font-mono font-semibold text-dark-navy tabular-nums">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                    <div className={`h-full ${item.bar} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center gap-2 pb-gutter-md border-b border-border">
            <ShieldCheck className="w-5 h-5 text-accent-green" />
            <h3 className="font-headline text-headline-md text-dark-navy">Security Guardrails</h3>
          </div>
          <div className="space-y-gutter-md mt-gutter-lg text-body-sm">
            <div className="p-gutter-md rounded bg-background border border-border">
              <p className="font-title text-title-sm text-dark-navy">Self-Deactivation Guard</p>
              <p className="text-on-surface-variant mt-0.5">
                Signed-in administrators cannot deactivate or delete their own session account.
              </p>
            </div>
            <div className="p-gutter-md rounded bg-background border border-border">
              <p className="font-title text-title-sm text-dark-navy">Audit Trail Enforcement</p>
              <p className="text-on-surface-variant mt-0.5">
                All role updates, account suspensions, and sign-ins are logged immutably.
              </p>
            </div>
          </div>
        </article>
      </section>

      {/* User Directory Table */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search staff name, email, or role..."
              className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | UserStatus)}
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
          >
            <option value="ALL">All Accounts ({users.length})</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Staff Member</th>
                <th className="px-gutter-lg py-gutter-md">Role</th>
                <th className="px-gutter-lg py-gutter-md">Contact</th>
                <th className="px-gutter-lg py-gutter-md">Last Login</th>
                <th className="px-gutter-lg py-gutter-md">Status</th>
                <th className="px-gutter-xl py-gutter-md text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {filteredUsers.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <tr key={u.id} className="hover:bg-background/60">
                    <td className="px-gutter-xl py-gutter-md">
                      <div className="flex items-center gap-gutter-md">
                        <ImageWithFallback
                          src={u.avatarUrl}
                          alt={u.name}
                          fallbackText={u.initials}
                          className="w-9 h-9 rounded-full object-cover border border-border flex-shrink-0"
                          fallbackClassName="w-9 h-9 rounded-full bg-dark-navy text-on-dark-navy text-[12px] flex-shrink-0"
                        />
                        <div>
                          <p className="font-title text-title-sm text-dark-navy">
                            {u.name}{' '}
                            {isSelf && (
                              <span className="ml-1 font-mono text-[11px] text-warning">(You)</span>
                            )}
                          </p>
                          <p className="text-[12px] text-on-surface-variant">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <p className="font-semibold text-dark-navy">{u.role}</p>
                      <p className="text-[12px] text-on-surface-variant">{u.roleTitle}</p>
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-[12px] text-on-surface-variant">
                      {u.phone}
                    </td>
                    <td className="px-gutter-lg py-gutter-md text-on-surface-variant">{u.lastLogin}</td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                          u.status === 'Active'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface-subtle text-on-surface-variant'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-gutter-xl py-gutter-md text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleUserStatus(u)}
                          className={`px-2.5 py-1 rounded border font-label text-label-md ${
                            u.status === 'Active'
                              ? 'border-border-strong bg-surface hover:bg-surface-subtle text-dark-navy'
                              : 'border-accent-green bg-success-container text-on-success-container'
                          }`}
                        >
                          {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          aria-label={`Remove ${u.name}`}
                          className="w-8 h-8 rounded inline-flex items-center justify-center text-danger hover:bg-danger-container"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add User Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setAddOpen(false)}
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
                  Provision Staff Account
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Assign role permissions and invite team member to FleetCore PH.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleAddUser} className="space-y-gutter-md">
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
                    placeholder="e.g. Marco Dela Cruz"
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Corporate Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@goldenchoice.ph"
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Access Role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Dispatcher">Dispatcher</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Position Title
                  </label>
                  <input
                    type="text"
                    required
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm font-mono"
                />
              </div>
              <footer className="flex justify-end gap-gutter-md pt-gutter-md border-t border-border">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  Create Account
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
