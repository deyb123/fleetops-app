import { useState } from 'react';
import { RecordModal } from './components/RecordModal';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ModuleTablePage } from './pages/ModuleTablePage';
import { ReportsPage } from './pages/ReportsPage';
import { INITIAL_DATA, NAV_ITEMS, Page, Row } from './types';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState({ name: 'Alex Santos', email: 'alex.santos@goldenchoice.ph' });
  const [page, setPage] = useState<Page>('Dashboard');
  const [data, setData] = useState(INITIAL_DATA);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<Row | null>(null);

  if (!loggedIn) {
    return (
      <AuthPage
        onLoginSuccess={(profile) => {
          setUserProfile(profile);
          setLoggedIn(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-[#0f1e36] text-slate-200 flex flex-col shrink-0">
        <div className="p-5 flex items-center gap-3 border-b border-slate-800">
          <img src="/gc-logo.jpg" alt="Golden Choice" className="h-8 rounded bg-white px-1.5 py-0.5 object-contain" />
          <span className="font-bold text-white tracking-tight">FleetCore</span>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <div key={item.label}>
              {item.section && <div className="px-3 pt-4 pb-1 text-[10px] font-bold tracking-widest text-slate-400">{item.section}</div>}
              <button
                type="button"
                onClick={() => setPage(item.label)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  page === item.label ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800/70'
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-slate-800 text-slate-200">{item.badge}</span>
                )}
              </button>
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800 flex items-center justify-between">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate">{userProfile.name}</div>
            <div className="text-xs text-slate-400 truncate">{userProfile.email}</div>
          </div>
          <button type="button" onClick={() => setLoggedIn(false)} className="text-xs text-rose-300 hover:text-rose-200 font-semibold cursor-pointer">
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">FleetCore</span>
            <span className="text-slate-300">/</span>
            <span className="font-semibold text-blue-600">{page}</span>
          </div>
          <span className="text-xs font-medium text-slate-500">Golden Choice Operations</span>
        </header>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{page}</h1>
            <p className="text-sm text-slate-500">Manage {page.toLowerCase()} records and live fleet status.</p>
          </div>

          {page === 'Dashboard' && <DashboardPage data={data} onNavigate={setPage} />}
          {page === 'Reports' && <ReportsPage />}
          {page !== 'Dashboard' && page !== 'Reports' && (
            <ModuleTablePage
              key={page}
              page={page}
              rows={data[page]}
              onAdd={() => { setEditingRow(null); setModalOpen(true); }}
              onEdit={(row) => { setEditingRow(row); setModalOpen(true); }}
              onDelete={(id) => setData((prev) => ({ ...prev, [page]: prev[page].filter((r) => r.id !== id) }))}
            />
          )}
        </div>
      </main>

      {modalOpen && page !== 'Dashboard' && page !== 'Reports' && (
        <RecordModal
          page={page}
          editingRow={editingRow}
          sampleRow={data[page][0] ?? { status: 'Available' }}
          onClose={() => setModalOpen(false)}
          onSave={(updated) => {
            setData((prev) => ({
              ...prev,
              [page]: editingRow
                ? prev[page].map((r) => (r.id === editingRow.id ? updated : r))
                : [updated, ...prev[page]],
            }));
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
