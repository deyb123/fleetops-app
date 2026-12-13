import { useMemo, useState } from 'react';
import { COMPILED_REPORTS } from '../types';

export function ReportsPage() {
  const [reportCat, setReportCat] = useState('All');
  const [search, setSearch] = useState('');

  const filteredReports = useMemo(() => {
    return COMPILED_REPORTS.filter((rep) => {
      const okCat = reportCat === 'All' || rep.category === reportCat;
      const okSearch = !search || rep.title.toLowerCase().includes(search.toLowerCase()) || rep.summary.toLowerCase().includes(search.toLowerCase());
      return okCat && okSearch;
    });
  }, [reportCat, search]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex gap-2 flex-wrap">
          {['All', 'Fuel', 'Drivers', 'Maintenance', 'Deliveries'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setReportCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${reportCat === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reports..."
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-64"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {filteredReports.map((rep) => (
          <div key={rep.id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">{rep.category}</span>
              <span className="text-xs text-slate-400">{rep.updated}</span>
            </div>
            <h3 className="font-bold text-slate-900">{rep.title}</h3>
            <p className="text-sm text-slate-600">{rep.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
