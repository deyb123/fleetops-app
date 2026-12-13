import React, { useMemo, useState } from 'react';
import {
  FileDown,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ASSETS } from '../data/seedData';
import { ReportCategory, ReportItem } from '../types/fleet';
import { ImageWithFallback } from '../components/ImageWithFallback';

const PDF_TEMPLATES: Record<
  ReportCategory,
  {
    kpis: [string, string][];
    headers: string[];
    rows: string[][];
  }
> = {
  Finance: {
    kpis: [
      ['Total Fleet Spend', '₱342,850'],
      ['Distance Covered', '42,180 km'],
      ['Cost per Kilometer', '₱8.13'],
    ],
    headers: ['Cost Center / Corridor', 'Units', 'Distance', 'Amount'],
    rows: [
      ['NLEX · Valenzuela → Clark Hub', '6', '14,820 km', '₱118,400'],
      ['SLEX · Valenzuela → Laguna', '5', '11,640 km', '₱96,250'],
      ['CALAX · Valenzuela → Batangas', '3', '9,120 km', '₱78,900'],
      ['Metro Manila · Port & C5 Loop', '3', '6,600 km', '₱49,300'],
    ],
  },
  Fuel: {
    kpis: [
      ['Total Diesel Spend', '₱248,400'],
      ['Total Volume', '4,105 L'],
      ['Fleet Avg Economy', '6.4 km/L'],
    ],
    headers: ['Vehicle / Plate', 'Station', 'Volume', 'Amount'],
    rows: [
      ['FL-021 · NBF 9034', 'Petron NLEX Bocaue', '1,120 L', '₱67,850'],
      ['FL-014 · NGA 4821', 'Shell SLEX Mamplasan', '1,045 L', '₱63,200'],
      ['FL-033 · NDO 1180', 'Caltex Valenzuela', '980 L', '₱59,400'],
      ['FL-019 · NCU 7412', 'Petron Batangas Port', '960 L', '₱57,950'],
    ],
  },
  Trips: {
    kpis: [
      ['Completed Dispatches', '142'],
      ['On-Time Arrival Rate', '94.8%'],
      ['Total Route Distance', '42,180 km'],
    ],
    headers: ['Corridor Route', 'Trips', 'On-Time', 'Distance'],
    rows: [
      ['NLEX · Valenzuela → Clark Hub', '48', '97.2%', '14,820 km'],
      ['SLEX · Valenzuela → Laguna', '39', '95.0%', '11,640 km'],
      ['CALAX · Valenzuela → Batangas', '28', '91.4%', '9,120 km'],
      ['Metro Manila · Port & C5 Loop', '27', '93.6%', '6,600 km'],
    ],
  },
  Maintenance: {
    kpis: [
      ['Total Repair & PMS', '₱54,900'],
      ['PMS Compliance', '88.0%'],
      ['Completed Work Orders', '6'],
    ],
    headers: ['Unit / Plate', 'Service Type', 'Workshop', 'Cost'],
    rows: [
      ['FL-008 · NBC 3319', '10,000 km PMS', 'Isuzu Balintawak', '₱18,500'],
      ['FL-027 · NDA 5520', 'Brake Pad Overhaul', 'Valenzuela Bay 2', '₱14,800'],
      ['FL-019 · NCU 7412', 'Hydraulic Seal Check', 'Valenzuela Bay 1', '₱6,900'],
      ['FL-014 · NGA 4821', 'Tire Rotation & Align', 'Bridgestone Bulacan', '₱4,200'],
    ],
  },
};

export const ReportsPage: React.FC = () => {
  const { reports, setReports, currentUser, showToast, recordAudit } = useFleet();

  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'ALL' | ReportCategory>('ALL');
  const [generateOpen, setGenerateOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<ReportItem | null>(null);

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReportCategory>('Finance');
  const [period, setPeriod] = useState('Dec 2026');

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      const matchesQ =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.period.toLowerCase().includes(q);
      const matchesC = catFilter === 'ALL' || r.category === catFilter;
      return matchesQ && matchesC;
    });
  }, [catFilter, reports, searchQuery]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const nextNum = 1205 + reports.length;
    const summaryMap: Record<ReportCategory, string> = {
      Finance: 'Total fleet spend ₱342,850 across 42,180 km · ₱8.13/km operating average.',
      Fuel: '6.4 km/L fleet average · 4,105 L diesel reconciled across Petron/Shell/Caltex.',
      Trips: '142 completed dispatches · 94.8% on-time arrival across Luzon corridors.',
      Maintenance: '88% PMS compliance · ₱54,900 scheduled & reactive repair ledger.',
    };
    const newRep: ReportItem = {
      id: `RPT-2026-${nextNum}`,
      createdAt: 'Dec 13, 2026',
      title: title.trim(),
      category,
      period: period.trim(),
      summary: summaryMap[category],
      status: 'Ready',
    };
    setReports((prev) => [newRep, ...prev]);
    recordAudit('Reports', 'Compiled Report Pack', `${newRep.id} · ${newRep.title}`, 'Info');
    showToast('success', 'Report Compiled', `${newRep.id} is ready for preview and export.`);
    setTitle('');
    setGenerateOpen(false);
    setPreviewReport(newRep);
  };

  const handleQuickPack = (packTitle: string, packCat: ReportCategory) => {
    const match = reports.find((r) => r.category === packCat);
    if (match) {
      setPreviewReport(match);
    } else {
      setPreviewReport({
        id: 'RPT-2026-QUICK',
        createdAt: 'Dec 13, 2026',
        title: packTitle,
        category: packCat,
        period: 'Dec 2026',
        summary: 'Generated snapshot pack for executive review.',
        status: 'Ready',
      });
    }
  };

  const triggerBlobDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownload = (format: 'PDF' | 'XLSX' | 'CSV') => {
    if (!previewReport) return;
    const tpl = PDF_TEMPLATES[previewReport.category];
    if (format === 'PDF') {
      recordAudit('Reports', 'Exported Bond Paper PDF', previewReport.id, 'Info');
      showToast('success', 'Preparing Print / PDF Export', 'Opening print dialog for 8.5" × 11" bond paper layout.');
      window.print();
      return;
    }

    const csvRows = [
      ['Golden Choice Logistics Corp.', previewReport.title, previewReport.id, previewReport.period],
      [],
      tpl.headers,
      ...tpl.rows,
    ]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const ext = format === 'CSV' ? 'csv' : 'xls';
    triggerBlobDownload(
      `${previewReport.id}_${previewReport.category}.${ext}`,
      csvRows,
      format === 'CSV' ? 'text/csv;charset=utf-8;' : 'application/vnd.ms-excel'
    );
    recordAudit('Reports', `Exported ${format} Spreadsheet`, previewReport.id, 'Info');
    showToast('success', `${format} Downloaded`, `${previewReport.id}.${ext} saved to your device.`);
  };

  const activeTemplate = previewReport ? PDF_TEMPLATES[previewReport.category] : null;

  return (
    <div className="space-y-gutter-xl">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-lg text-dark-navy">
            Reports, Analytics &amp; Exports
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            Compile monthly executive summaries, inspect 8.5&quot; × 11&quot; bond-paper audit copies, and export CSV/Excel packs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setGenerateOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Monthly Pack</span>
        </button>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Monthly Fleet Spend</span>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            ₱342,850
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">₱8.13 per km avg</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">On-Time Arrival Rate</span>
          <p className="font-headline text-display-lg-mobile text-accent-green mt-gutter-md font-mono tabular-nums">
            94.8%
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">142 dispatches logged</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Fleet Avg Fuel Economy</span>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md font-mono tabular-nums">
            6.4 km/L
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">4,105 L diesel consumed</p>
        </article>
        <article className="bg-surface border border-border rounded-md p-gutter-xl">
          <span className="font-label text-label-md text-on-surface-variant">Compiled Packs</span>
          <p className="font-headline text-display-lg-mobile text-dark-navy mt-gutter-md tabular-nums">
            {reports.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">Ready for audit export</p>
        </article>
      </section>

      {/* Corridor Utilization + Quick Report Packs */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <article className="lg:col-span-7 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Corridor Utilization &amp; Performance
          </h3>
          <div className="space-y-gutter-md mt-gutter-lg">
            {[
              { name: 'NLEX · Valenzuela → Clark Hub', val: '14,820 km (97.2% On-Time)', pct: 88, bar: 'bg-accent-green' },
              { name: 'SLEX · Valenzuela → Laguna', val: '11,640 km (95.0% On-Time)', pct: 72, bar: 'bg-primary' },
              { name: 'CALAX · Valenzuela → Batangas', val: '9,120 km (91.4% On-Time)', pct: 58, bar: 'bg-warning' },
              { name: 'Metro Manila · Port & C5 Loop', val: '6,600 km (93.6% On-Time)', pct: 44, bar: 'bg-primary' },
            ].map((row) => (
              <div key={row.name}>
                <div className="flex justify-between text-body-sm mb-1">
                  <span className="font-medium text-dark-navy">{row.name}</span>
                  <span className="font-mono text-[12px] text-on-surface-variant">{row.val}</span>
                </div>
                <div className="h-2.5 rounded-full bg-surface-subtle overflow-hidden">
                  <div className={`h-full ${row.bar} rounded-full`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface border border-border rounded-md p-gutter-xl">
          <h3 className="font-headline text-headline-md text-dark-navy pb-gutter-md border-b border-border">
            Quick Report Packs
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md mt-gutter-lg">
            {[
              { label: 'Executive Cost Pack', cat: 'Finance' as const },
              { label: 'Diesel Efficiency Pack', cat: 'Fuel' as const },
              { label: 'Corridor Dispatch Pack', cat: 'Trips' as const },
              { label: 'PMS & Repair Ledger', cat: 'Maintenance' as const },
            ].map((pack) => (
              <button
                key={pack.label}
                type="button"
                onClick={() => handleQuickPack(pack.label, pack.cat)}
                className="p-gutter-md rounded border border-border bg-background hover:bg-surface-subtle text-left transition-colors"
              >
                <p className="font-title text-title-sm text-dark-navy">{pack.label}</p>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  Preview 8.5&quot;×11&quot; bond paper
                </p>
              </button>
            ))}
          </div>
        </article>
      </section>

      {/* Compiled Report Archive */}
      <section className="bg-surface border border-border rounded-md overflow-hidden">
        <div className="p-gutter-lg border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search report ID, title, or period..."
              className="w-full pl-9 pr-gutter-md py-gutter-sm rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'ALL' | ReportCategory)}
            className="rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
          >
            <option value="ALL">All Categories ({reports.length})</option>
            <option value="Finance">Finance</option>
            <option value="Fuel">Fuel</option>
            <option value="Trips">Trips</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border text-on-surface-variant font-label text-label-sm uppercase">
                <th className="px-gutter-xl py-gutter-md">Report ID / Date</th>
                <th className="px-gutter-lg py-gutter-md">Report Title</th>
                <th className="px-gutter-lg py-gutter-md">Category</th>
                <th className="px-gutter-lg py-gutter-md">Period</th>
                <th className="px-gutter-lg py-gutter-md">Status</th>
                <th className="px-gutter-xl py-gutter-md text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-body-sm">
              {filteredReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-background/60">
                  <td className="px-gutter-xl py-gutter-md">
                    <p className="font-mono font-semibold text-dark-navy">{rep.id}</p>
                    <p className="text-[12px] text-on-surface-variant">{rep.createdAt}</p>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-title text-title-sm text-dark-navy">
                    {rep.title}
                  </td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-surface-subtle text-on-surface-variant font-label text-label-sm">
                      {rep.category}
                    </span>
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono">{rep.period}</td>
                  <td className="px-gutter-lg py-gutter-md">
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      {rep.status}
                    </span>
                  </td>
                  <td className="px-gutter-xl py-gutter-md text-right">
                    <button
                      type="button"
                      onClick={() => setPreviewReport(rep)}
                      className="px-gutter-md py-1 rounded border border-border-strong bg-surface hover:bg-surface-subtle font-label text-label-md text-dark-navy"
                    >
                      Preview
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Generate Monthly Pack Modal */}
      {generateOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setGenerateOpen(false)}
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
                  Generate Monthly Pack
                </h3>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Compile an executive summary or operational audit pack.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGenerateOpen(false)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleGenerate} className="space-y-gutter-md">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Report Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. December Corridor Fuel & Toll Pack"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ReportCategory)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  >
                    <option value="Finance">Finance</option>
                    <option value="Fuel">Fuel</option>
                    <option value="Trips">Trips</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface-variant mb-1">
                    Reporting Period
                  </label>
                  <input
                    type="text"
                    required
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                  />
                </div>
              </div>
              <footer className="flex justify-end gap-gutter-md pt-gutter-md border-t border-border">
                <button
                  type="button"
                  onClick={() => setGenerateOpen(false)}
                  className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  Compile Report
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {/* Real Bond Paper Preview Modal */}
      {previewReport && activeTemplate && (
        <div
          className="fixed inset-0 z-50 bg-scrim/75 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewReport(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-3xl bg-surface text-on-surface border border-border rounded-md shadow-xl p-gutter-xl my-auto max-h-[92vh] overflow-y-auto"
          >
            <header className="flex items-start justify-between gap-gutter-md pb-gutter-md mb-gutter-md border-b border-border no-print">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-dark-navy">
                    {previewReport.title}
                  </h2>
                  <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-mono text-label-sm">
                    Bond Paper · 8.5&quot; × 11&quot;
                  </span>
                </div>
                <p className="font-mono text-mono-md text-on-surface-variant mt-1">
                  {previewReport.id} · {previewReport.category} · {previewReport.period}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                aria-label="Close preview"
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="bg-surface-subtle border border-border rounded-md p-gutter-lg sm:p-gutter-xl">
              <article className="max-w-[580px] min-h-[700px] mx-auto bg-surface border border-border-strong shadow-md px-8 py-9 sm:px-10 sm:py-11 flex flex-col justify-between gap-gutter-lg">
                <div className="space-y-gutter-lg">
                  {/* Corporate Letterhead */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-gutter-md pb-gutter-md border-b-2 border-dark-navy">
                    <div className="flex items-center gap-gutter-md">
                      <div className="w-11 h-11 rounded bg-dark-navy flex items-center justify-center p-1.5 flex-shrink-0">
                        <ImageWithFallback
                          src={ASSETS.logo}
                          alt="Golden Choice Logo"
                          fallbackText="GC"
                          className="w-full h-full object-contain"
                          fallbackClassName="w-full h-full text-on-dark-navy text-label-md"
                        />
                      </div>
                      <div>
                        <p className="font-headline font-bold italic text-title-sm tracking-tight uppercase text-dark-navy leading-none">
                          Golden Choice Logistics Corp.
                        </p>
                        <p className="font-body text-label-sm text-on-surface-variant mt-1">
                          Valenzuela City, Metro Manila · Fleet Operations Division
                        </p>
                        <p className="font-headline text-title-md text-dark-navy mt-1.5">
                          {previewReport.title}
                        </p>
                      </div>
                    </div>
                    <div className="sm:text-right font-mono text-label-sm text-on-surface-variant space-y-0.5 flex-shrink-0">
                      <p className="text-dark-navy font-semibold">{previewReport.id}</p>
                      <p>
                        Period: <span className="text-dark-navy">{previewReport.period}</span>
                      </p>
                      <p>Date: {previewReport.createdAt}</p>
                    </div>
                  </div>

                  {/* Executive Summary */}
                  <div className="p-gutter-md border border-border bg-background/60">
                    <p className="font-label text-label-sm uppercase text-on-surface-variant mb-1">
                      Executive Summary
                    </p>
                    <p className="font-body text-body-sm text-on-surface leading-relaxed">
                      {previewReport.summary}
                    </p>
                  </div>

                  {/* 3-Col Printed KPI Strip */}
                  <div className="grid grid-cols-3 gap-gutter-sm">
                    {activeTemplate.kpis.map(([kLabel, kVal]) => (
                      <div key={kLabel} className="p-gutter-sm border border-border bg-surface">
                        <p className="font-label text-label-sm text-on-surface-variant">{kLabel}</p>
                        <p className="font-headline text-title-md text-dark-navy mt-1 tabular-nums">
                          {kVal}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Printed Table */}
                  <div className="border border-border">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-surface-subtle border-b border-border-strong font-label text-label-sm uppercase text-dark-navy">
                        <tr>
                          {activeTemplate.headers.map((h, i) => (
                            <th
                              key={h}
                              className={`px-gutter-sm py-gutter-xs ${i > 0 ? 'text-right' : ''}`}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border font-body text-body-sm">
                        {activeTemplate.rows.map((r, rIdx) => (
                          <tr key={rIdx}>
                            {r.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-gutter-sm py-gutter-xs ${
                                  cIdx === 0
                                    ? 'font-medium text-dark-navy'
                                    : 'text-right font-mono tabular-nums'
                                } ${cIdx === r.length - 1 ? 'text-dark-navy font-semibold' : ''}`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Signatories */}
                <div className="pt-6 space-y-gutter-md">
                  <div className="grid grid-cols-2 gap-8 pt-4">
                    <div>
                      <div className="border-b border-border-strong pb-1 font-body text-body-sm font-medium text-dark-navy">
                        {currentUser.name}
                      </div>
                      <p className="font-label text-label-sm text-on-surface-variant mt-1">
                        Prepared by · {currentUser.roleTitle}
                      </p>
                    </div>
                    <div>
                      <div className="border-b border-border-strong pb-1 font-body text-body-sm font-medium text-dark-navy">
                        Operations Director
                      </div>
                      <p className="font-label text-label-sm text-on-surface-variant mt-1">
                        Verified &amp; Approved by
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-sm border-t border-border font-mono text-label-sm text-on-surface-variant">
                    <span>Golden Choice Fleet System · Official Audit Copy</span>
                    <span>Page 1 of 1</span>
                  </div>
                </div>
              </article>
            </div>

            <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md pt-gutter-lg mt-gutter-lg border-t border-border no-print">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => handleDownload('PDF')}
                  className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('XLSX')}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface text-on-surface border border-border-strong hover:bg-surface-subtle font-label text-label-lg"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Excel (.xlsx)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('CSV')}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface text-on-surface border border-border-strong hover:bg-surface-subtle font-label text-label-lg"
                >
                  <FileText className="w-4 h-4" />
                  <span>CSV (.csv)</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                className="px-gutter-lg py-gutter-sm rounded bg-surface text-on-surface border border-border-strong hover:bg-surface-subtle font-label text-label-lg"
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
