import { ModulePageName, Page, Row } from '../types';

export function DashboardPage({
  data,
  onNavigate,
}: {
  data: Record<ModulePageName, Row[]>;
  onNavigate: (page: Page) => void;
}) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <button type="button" onClick={() => onNavigate('Vehicles')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
        <div className="text-xs font-semibold text-slate-500">Total Vehicles</div>
        <div className="text-3xl font-bold text-slate-900 mt-1">{data.Vehicles.length}</div>
        <div className="text-xs text-emerald-600 mt-1">{data.Vehicles.filter((v) => v.status === 'Available').length} available</div>
      </button>
      <button type="button" onClick={() => onNavigate('Drivers')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
        <div className="text-xs font-semibold text-slate-500">Active Drivers</div>
        <div className="text-3xl font-bold text-slate-900 mt-1">{data.Drivers.length}</div>
        <div className="text-xs text-blue-600 mt-1">{data.Drivers.filter((d) => d.status === 'On trip').length} on trip</div>
      </button>
      <button type="button" onClick={() => onNavigate('Trips')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
        <div className="text-xs font-semibold text-slate-500">Active Trips</div>
        <div className="text-3xl font-bold text-slate-900 mt-1">{data.Trips.filter((t) => t.status !== 'Completed').length}</div>
        <div className="text-xs text-amber-600 mt-1">Needs attention</div>
      </button>
      <button type="button" onClick={() => onNavigate('Maintenance')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
        <div className="text-xs font-semibold text-slate-500">Open Maintenance</div>
        <div className="text-3xl font-bold text-slate-900 mt-1">{data.Maintenance.filter((m) => m.status !== 'Completed').length}</div>
        <div className="text-xs text-slate-500 mt-1">1 in the shop · 1 waiting</div>
      </button>
    </div>
  );
}
