import { useMemo, useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { ModulePageName, Row } from '../types';

export function ModuleTablePage({
  page,
  rows,
  onAdd,
  onEdit,
  onDelete,
}: {
  page: ModulePageName;
  rows: Row[];
  onAdd: () => void;
  onEdit: (row: Row) => void;
  onDelete: (id: string | number) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const statusesForPage = useMemo(
    () => ['All', ...Array.from(new Set(rows.map((r) => String(r.status))))],
    [rows],
  );

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        const okStatus = statusFilter === 'All' || String(r.status) === statusFilter;
        const okSearch = !search || Object.values(r).some((v) => String(v).toLowerCase().includes(search.toLowerCase()));
        return okStatus && okSearch;
      }),
    [rows, statusFilter, search],
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {statusesForPage.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${page.toLowerCase()}...`}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-56"
          />
          <button
            type="button"
            onClick={onAdd}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
          >
            + Add
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              {Object.keys(filtered[0] ?? rows[0] ?? { id: 1, status: '' })
                .filter((k) => k !== 'id')
                .map((k) => (
                  <th key={k} className="px-4 py-3 font-semibold">{k}</th>
                ))}
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50">
                {Object.entries(row)
                  .filter(([k]) => k !== 'id')
                  .map(([k, v]) => (
                    <td key={k} className="px-4 py-3 text-slate-700">
                      {k === 'status' ? <StatusBadge status={String(v)} /> : String(v)}
                    </td>
                  ))}
                <td className="px-4 py-3 text-right space-x-2">
                  <button type="button" onClick={() => onEdit(row)} className="text-blue-600 hover:underline font-medium text-xs cursor-pointer">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm('Delete this record?')) return;
                      onDelete(row.id);
                    }}
                    className="text-rose-600 hover:underline font-medium text-xs cursor-pointer"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
