export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'On trip': 'bg-blue-50 text-blue-700 border-blue-200',
    'On the road': 'bg-blue-50 text-blue-700 border-blue-200',
    'In the shop': 'bg-blue-50 text-blue-700 border-blue-200',
    'In repair': 'bg-amber-50 text-amber-700 border-amber-200',
    Waiting: 'bg-amber-50 text-amber-700 border-amber-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Low: 'bg-amber-50 text-amber-700 border-amber-200',
    Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
    'Off duty': 'bg-slate-100 text-slate-600 border-slate-200',
    Scheduled: 'bg-slate-100 text-slate-600 border-slate-200',
    Failed: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  const cls = map[status] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {status}
    </span>
  );
}
