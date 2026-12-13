import React, { useMemo, useState } from 'react';
import { Activity, AlertTriangle, Eye, Info, Search, ShieldCheck } from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { AuditSeverity } from '../types/fleet';

export const ActivityLogsPage: React.FC = () => {
  const { activityLogs } = useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | AuditSeverity>('ALL');

  const counts = useMemo(
    () => ({
      total: activityLogs.length,
      alerts: activityLogs.filter((l) => l.severity === 'Alert').length,
      notices: activityLogs.filter((l) => l.severity === 'Notice').length,
      audits: activityLogs.filter((l) => l.severity === 'Audit').length,
    }),
    [activityLogs]
  );

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activityLogs.filter((l) => {
      const matchesQ =
        !q ||
        l.id.toLowerCase().includes(q) ||
        l.actor.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q);
      const matchesS = severityFilter === 'ALL' || l.severity === severityFilter;
      return matchesQ && matchesS;
    });
  }, [activityLogs, searchQuery, severityFilter]);

  return (
    <div className="space-y-gutter-xl">
      <section>
        <h2 className="font-headline text-headline-lg text-dark-navy">
          Activity Logs &amp; Audit Trail
        </h2>
        <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
          Immutable operational history across fleet dispatches, fuel receipts, GPS pings, and user governance.
        </p>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Logged Events</span>
            <Activity className="w-4 h-4 text-primary" />
          </div>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {counts.total}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Auto-recorded live actions
          </p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Critical Alerts</span>
            <AlertTriangle className="w-4 h-4 text-danger" />
          </div>
          <p className="font-headline text-display-lg-mobile text-danger mt-gutter-md tabular-nums">
            {counts.alerts}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">GPS or security flags</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Operational Notices</span>
            <Info className="w-4 h-4 text-warning" />
          </div>
          <p className="font-headline text-display-lg-mobile text-warning mt-gutter-md tabular-nums">
            {counts.notices}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Dispatches &amp; entries</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Compliance Audits</span>
            <ShieldCheck className="w-4 h-4 text-accent-green" />
          </div>
          <p className="font-headline text-display-lg-mobile text-accent-green mt-gutter-md tabular-nums">
            {counts.audits}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">RBAC &amp; sync checks</p>
        </article>
      </section>

      {/* Audit Volume + Active Monitors */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Audit Volume by Module
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { mod: 'Trips & GPS Telemetry', pct: 42 },
              { mod: 'Fuel & Expense Vouchers', pct: 28 },
              { mod: 'Maintenance & Vehicle Registry', pct: 18 },
              { mod: 'User Governance & Auth', pct: 12 },
            ].map((m) => (
              <div key={m.mod}>
                <div className="flex justify-between text-body-sm mb-1">
                  <span className="font-medium text-dark-navy">{m.mod}</span>
                  <span className="font-mono text-on-surface-variant">{m.pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${m.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Active Audit Monitors
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg text-body-sm">
            {[
              { title: 'GPS Transponder Heartbeat', state: 'Watching 48 units' },
              { title: 'Fuel Card Variance Check', state: 'Threshold > 10%' },
              { title: 'Admin RBAC Mutation Hook', state: 'Enabled · Real-time' },
            ].map((mon) => (
              <div
                key={mon.title}
                className="p-gutter-md rounded bg-background border border-border flex items-center justify-between"
              >
                <span className="font-title text-title-sm text-dark-navy">{mon.title}</span>
                <span className="inline-flex items-center gap-1 font-mono text-[12px] text-accent-green">
                  <Eye className="w-3.5 h-3.5" />
                  {mon.state}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Audit Trail Table */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search actor, action, module, or target..."
              className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | AuditSeverity)}
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
          >
            <option value="ALL">All Severities ({activityLogs.length})</option>
            <option value="Info">Info</option>
            <option value="Notice">Notice</option>
            <option value="Alert">Alert</option>
            <option value="Audit">Audit</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Event ID / Timestamp</th>
                <th className="px-gutter-lg py-gutter-md">Actor</th>
                <th className="px-gutter-lg py-gutter-md">Module</th>
                <th className="px-gutter-lg py-gutter-md">Action &amp; Target</th>
                <th className="px-gutter-xl py-gutter-md text-right">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-background/60">
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-mono font-semibold text-dark-navy">{log.id}</p>
                    <p className="font-mono text-[12px] text-on-surface-variant">{log.timestamp}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-medium text-dark-navy">{log.actor}</p>
                    <p className="text-[12px] text-on-surface-variant">{log.actorRole}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-[12px] text-dark-navy">
                    {log.module}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <p className="font-medium text-dark-navy">{log.action}</p>
                    <p className="text-[12px] text-on-surface-variant">{log.target}</p>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        log.severity === 'Alert'
                          ? 'bg-danger-container text-on-danger-container'
                          : log.severity === 'Notice'
                          ? 'bg-warning-container text-on-warning-container'
                          : log.severity === 'Audit'
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {log.severity}
                    </span>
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
