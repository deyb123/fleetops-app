import { FormEvent, useMemo, useState } from 'react';

type Page =
  | 'Dashboard'
  | 'Vehicles'
  | 'Drivers'
  | 'Trips'
  | 'Fuel'
  | 'Maintenance'
  | 'Deliveries'
  | 'Expenses'
  | 'Reports';

type Row = Record<string, string | number>;

const NAV_ITEMS: { label: Page; section?: string; badge?: number }[] = [
  { label: 'Dashboard', section: 'OVERVIEW' },
  { label: 'Vehicles', section: 'FLEET OPERATIONS' },
  { label: 'Drivers' },
  { label: 'Trips', badge: 8 },
  { label: 'Fuel' },
  { label: 'Maintenance', badge: 2 },
  { label: 'Deliveries', badge: 7 },
  { label: 'Expenses' },
  { label: 'Reports', section: 'ANALYTICS' },
];

const INITIAL_DATA: Record<Exclude<Page, 'Dashboard' | 'Reports'>, Row[]> = {
  Vehicles: [
    { id: 1, unit: 'TRK-001', plate: 'NAA-1842', type: '10-Wheeler Truck', driver: 'Miguel Santos', nextService: 'in 1,200 km', odometer: '64,820 km', status: 'On trip' },
    { id: 2, unit: 'TRK-002', plate: 'NAB-2931', type: '6-Wheeler Truck', driver: 'Jose Ramirez', nextService: 'in 2,400 km', odometer: '48,150 km', status: 'Available' },
    { id: 3, unit: 'VAN-001', plate: 'NAC-4408', type: 'Panel Van', driver: 'Unassigned', nextService: 'in 3,800 km', odometer: '31,900 km', status: 'Available' },
    { id: 4, unit: 'VAN-002', plate: 'NAD-5517', type: 'Refrigerated Van', driver: 'Carlo Mendoza', nextService: 'in 950 km', odometer: '52,410 km', status: 'On trip' },
    { id: 5, unit: 'TRK-003', plate: 'NAE-6204', type: 'Prime Mover', driver: 'Unassigned', nextService: 'Jun 24', odometer: '84,210 km', status: 'In repair' },
    { id: 6, unit: 'PUP-001', plate: 'NAF-7390', type: 'Pickup Truck', driver: 'Unassigned', nextService: 'Paused', odometer: '91,040 km', status: 'Inactive' },
  ],
  Drivers: [
    { id: 1, name: 'Miguel Santos', contact: '0917 123 4567', license: 'N01-23-456789', vehicle: 'TRK-001', licenseExpires: 'Mar 2027', tripsMonth: 14, status: 'On trip' },
    { id: 2, name: 'Jose Ramirez', contact: '0918 234 5678', license: 'N02-18-234567', vehicle: 'Unassigned', licenseExpires: 'in 18 days', tripsMonth: 9, status: 'Available' },
    { id: 3, name: 'Carlo Mendoza', contact: '0919 345 6789', license: 'N03-20-345678', vehicle: 'VAN-002', licenseExpires: 'Nov 2026', tripsMonth: 11, status: 'On trip' },
    { id: 4, name: 'Ramon Villanueva', contact: '0920 456 7890', license: 'N04-19-456789', vehicle: 'TRK-002', licenseExpires: 'Jan 2027', tripsMonth: 8, status: 'Available' },
    { id: 5, name: 'Daniel Cruz', contact: '0921 567 8901', license: 'N05-17-567890', vehicle: 'Unassigned', licenseExpires: 'Aug 2026', tripsMonth: 3, status: 'Off duty' },
  ],
  Trips: [
    { id: 1, tripId: 'TRP-0108', unit: 'VAN-001', driver: 'Carlo Mendoza', origin: 'Quezon City', destination: 'Antipolo City', cargo: 'Electronic parts · 1.2 t', schedule: 'Left Jun 14, 8:00 AM', eta: 'Delayed 5 days', status: 'On the road' },
    { id: 2, tripId: 'TRP-0105', unit: 'VAN-002', driver: 'Ramon Villanueva', origin: 'Manila', destination: 'Tagaytay City', cargo: 'Frozen food · 800 kg', schedule: 'Due Jun 12, 6:00 AM', eta: 'Overdue 8 days', status: 'Scheduled' },
    { id: 3, tripId: 'TRP-0107', unit: 'TRK-001', driver: 'Miguel Santos', origin: 'Manila', destination: 'Batangas City', cargo: 'Construction materials · 6 t', schedule: 'Jun 18, 7:30 AM', eta: 'Took 4h 20m · 112 km', status: 'Completed' },
    { id: 4, tripId: 'TRP-0106', unit: 'TRK-002', driver: 'Jose Ramirez', origin: 'Pasig', destination: 'San Fernando', cargo: 'Packaged goods · 3.4 t', schedule: 'Jun 16, 9:00 AM', eta: 'Took 2h 45m · 74 km', status: 'Completed' },
  ],
  Fuel: [
    { id: 1, date: 'Jun 18, 2025', unit: 'TRK-001', driver: 'Miguel Santos', station: 'Petron · Diesel', liters: '82.5 L at ₱65.10', amount: '₱5,370.75', efficiency: '3.8 km/L', status: 'Normal' },
    { id: 2, date: 'Jun 16, 2025', unit: 'TRK-002', driver: 'Jose Ramirez', station: 'Shell · Diesel', liters: '70.2 L at ₱64.90', amount: '₱4,555.98', efficiency: '2.6 km/L', status: 'Low' },
    { id: 3, date: 'Jun 14, 2025', unit: 'VAN-001', driver: 'Carlo Mendoza', station: 'Caltex · Diesel', liters: '42.0 L at ₱65.30', amount: '₱2,742.60', efficiency: '8.1 km/L', status: 'Normal' },
  ],
  Maintenance: [
    { id: 1, unit: 'TRK-003', service: 'Transmission repair', type: 'Corrective', shop: 'AutoPro Service', dates: 'In since Jun 17 · back Jun 24', cost: '₱28,500', status: 'In the shop' },
    { id: 2, unit: 'TRK-002', service: 'Wheel alignment', type: 'Corrective', shop: 'No shop assigned', dates: 'Requested Jun 4', cost: '₱4,500', status: 'Waiting' },
    { id: 3, unit: 'TRK-001', service: 'Engine oil and filter', type: 'Preventive', shop: 'AutoPro Service', dates: 'Done Jun 13 · next in 10,000 km', cost: '₱6,800', status: 'Completed' },
  ],
  Deliveries: [
    { id: 1, date: 'Jun 19, 2025', unit: 'TRK-001', customer: 'BuildRight Construction', receipt: 'DR-2025-1041', status: 'Delivered' },
    { id: 2, date: 'Jun 17, 2025', unit: 'TRK-002', customer: 'NorthMart Pampanga', receipt: 'DR-2025-1038', status: 'Delivered' },
    { id: 3, date: 'Jun 15, 2025', unit: 'VAN-001', customer: 'MedSupply Central', receipt: 'DR-2025-1034', status: 'Pending' },
    { id: 4, date: 'Jun 12, 2025', unit: 'VAN-002', customer: 'Highland Foods Inc.', receipt: 'DR-2025-1029', status: 'Failed' },
  ],
  Expenses: [
    { id: 1, date: 'Jun 18, 2025', unit: 'TRK-001', category: 'Toll & Parking', description: 'SLEX & STAR Tollway', amount: '₱1,450.00', status: 'Approved' },
    { id: 2, date: 'Jun 16, 2025', unit: 'TRK-002', category: 'Allowance', description: 'Driver meal & lodging', amount: '₱1,200.00', status: 'Approved' },
    { id: 3, date: 'Jun 14, 2025', unit: 'VAN-001', category: 'Permits', description: 'City delivery pass', amount: '₱850.00', status: 'Pending' },
  ],
};

const COMPILED_REPORTS = [
  { id: 1, title: 'Monthly Fleet Fuel & Efficiency', category: 'Fuel', period: 'Jun 2025', updated: 'Jun 20, 2025', summary: 'Total ₱35,185 across 8 refuels · 3.9 km/L avg' },
  { id: 2, title: 'Driver Trip & Compliance Roster', category: 'Drivers', period: 'Jun 2025', updated: 'Jun 20, 2025', summary: '5 drivers · 1 license expiring within 30 days' },
  { id: 3, title: 'Maintenance & Downtime Summary', category: 'Maintenance', period: 'Jun 2025', updated: 'Jun 19, 2025', summary: '2 open jobs (₱33,000 est.) · 4 completed' },
  { id: 4, title: 'Delivery Fulfillment & SLA Report', category: 'Deliveries', period: 'Jun 2025', updated: 'Jun 19, 2025', summary: '71% on-time delivery rate across 7 dispatches' },
];

function StatusBadge({ status }: { status: string }) {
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

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot' | 'verify'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [authError, setAuthError] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [pendingUser, setPendingUser] = useState<{ name: string; email: string; code: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');

  const [page, setPage] = useState<Page>('Dashboard');
  const [data, setData] = useState(INITIAL_DATA);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [reportCat, setReportCat] = useState('All');
  const [userProfile, setUserProfile] = useState({ name: 'Alex Santos', email: 'alex.santos@goldenchoice.ph' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<Row | null>(null);

  const sendEmailJS = async (templateId: string, params: Record<string, string>) => {
    await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: 'service_74h775b',
        template_id: templateId,
        user_id: 'SAz8D6WN9nwK3n4ki',
        template_params: params,
      }),
    });
  };

  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

  const handleSignIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    setLoggedIn(true);
  };

  const handleSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const first = String(form.get('firstName') ?? '').trim();
    const middle = String(form.get('middleName') ?? '').trim();
    const last = String(form.get('lastName') ?? '').trim();
    const ext = String(form.get('extension') ?? '').trim();
    const email = String(form.get('email') ?? '').trim();

    if (!strongPasswordRegex.test(signupPassword)) {
      setAuthError('Password must be 8+ characters with uppercase, lowercase, number, and symbol.');
      return;
    }
    if (signupPassword !== signupConfirm) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthError('');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      await sendEmailJS('template_pzofq39', { email, passcode: code, time: expiresAt });
    } catch {
      // Continue to verification screen
    }
    const fullName = [first, middle, last, ext].filter(Boolean).join(' ');
    setPendingUser({ name: fullName || 'User', email, code });
    setVerifyCode('');
    setAuthMode('verify');
  };

  const handleVerify = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pendingUser || verifyCode.trim() !== pendingUser.code) {
      setAuthError('Invalid confirmation code. Please check your email.');
      return;
    }
    setUserProfile({ name: pendingUser.name, email: pendingUser.email });
    setPendingUser(null);
    setAuthError('');
    setAuthMode('signin');
  };

  const handleForgot = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');
    try {
      await sendEmailJS('template_nhz8i7t', {
        email: resetEmail.trim(),
        link: `${window.location.origin}/?reset=${encodeURIComponent(resetEmail.trim())}`,
      });
      setResetSent(true);
    } catch {
      setAuthError('Could not send reset email. Please check the address and try again.');
    }
  };

  const currentRows = useMemo(() => {
    if (page === 'Dashboard' || page === 'Reports') return [];
    const rows = data[page];
    return rows.filter((r) => {
      const okStatus = statusFilter === 'All' || String(r.status) === statusFilter;
      const okSearch = !search || Object.values(r).some((v) => String(v).toLowerCase().includes(search.toLowerCase()));
      return okStatus && okSearch;
    });
  }, [page, data, statusFilter, search]);

  const statusesForPage = useMemo(() => {
    if (page === 'Dashboard' || page === 'Reports') return ['All'];
    return ['All', ...Array.from(new Set(data[page].map((r) => String(r.status))))];
  }, [page, data]);

  const filteredReports = useMemo(() => {
    return COMPILED_REPORTS.filter((rep) => {
      const okCat = reportCat === 'All' || rep.category === reportCat;
      const okSearch = !search || rep.title.toLowerCase().includes(search.toLowerCase()) || rep.summary.toLowerCase().includes(search.toLowerCase());
      return okCat && okSearch;
    });
  }, [reportCat, search]);

  if (!loggedIn) {
    return (
      <div className="min-h-screen grid lg:grid-cols-2 bg-white">
        <section className="hidden lg:flex flex-col justify-between p-12 bg-[#0f1e36] text-white">
          <div className="flex items-center gap-3">
            <img src="/gc-logo.jpg" alt="Golden Choice" className="h-10 rounded-lg bg-white px-2 py-1 object-contain" />
            <div>
              <div className="font-bold text-lg tracking-tight">FleetCore</div>
              <div className="text-xs text-slate-400">Golden Choice Operations</div>
            </div>
          </div>
          <div className="max-w-md space-y-4">
            <span className="text-xs font-semibold tracking-widest uppercase text-blue-400">Logistics Control Center</span>
            <h1 className="text-4xl font-bold leading-tight">Every vehicle. Every route. One view.</h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              Manage fleet dispatch, driver compliance, fuel efficiency, preventive maintenance, and delivery performance from one unified workspace.
            </p>
          </div>
          <p className="text-xs text-slate-500">© 2025 Golden Choice · FleetCore Operations</p>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10 bg-slate-50">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-7 space-y-5">
            {(authMode === 'signin' || authMode === 'signup') && (
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setAuthMode('signin'); }}
                  className={`py-2 text-sm font-semibold rounded-lg transition ${authMode === 'signin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setAuthMode('signup'); }}
                  className={`py-2 text-sm font-semibold rounded-lg transition ${authMode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                >
                  Sign Up
                </button>
              </div>
            )}

            {authMode === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Welcome back</p>
                  <h2 className="text-2xl font-bold text-slate-900">Sign in to FleetCore</h2>
                </div>
                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                  <span>Email Address</span>
                  <input type="email" required autoFocus placeholder="alex@goldenchoice.ph" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </label>
                <label className="block space-y-1.5 text-sm font-medium text-slate-700">
                  <span>Password</span>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} required placeholder="Password" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-slate-800">
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>
                <div className="flex justify-end">
                  <button type="button" onClick={() => { setResetSent(false); setAuthError(''); setAuthMode('forgot'); }} className="text-xs font-semibold text-blue-600 hover:underline">
                    Forgot password?
                  </button>
                </div>
                <button className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition cursor-pointer">
                  Sign in
                </button>
              </form>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Get started</p>
                  <h2 className="text-2xl font-bold text-slate-900">Create your account</h2>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block text-xs font-medium text-slate-700">
                    First Name <span className="text-rose-600">*</span>
                    <input name="firstName" required placeholder="Alex" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                  </label>
                  <label className="block text-xs font-medium text-slate-700">
                    Middle Name
                    <input name="middleName" placeholder="Optional" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <label className="col-span-2 block text-xs font-medium text-slate-700">
                    Last Name <span className="text-rose-600">*</span>
                    <input name="lastName" required placeholder="Santos" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                  </label>
                  <label className="block text-xs font-medium text-slate-700">
                    Ext.
                    <input name="extension" placeholder="Jr., III" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                  </label>
                </div>
                <label className="block text-xs font-medium text-slate-700">
                  Email <span className="text-rose-600">*</span>
                  <input name="email" type="email" required placeholder="alex@gmail.com" className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                </label>
                <label className="block text-xs font-medium text-slate-700">
                  Password <span className="text-rose-600">*</span>
                  <div className="relative mt-1">
                    <input type={showPassword ? 'text' : 'password'} required value={signupPassword} onChange={(e) => { setSignupPassword(e.target.value); setAuthError(''); }} placeholder="8+ chars, A-Z, a-z, 0-9, symbol" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm pr-12" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2 text-xs text-slate-500">
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>
                {signupPassword.length > 0 && !strongPasswordRegex.test(signupPassword) && (
                  <p className="text-xs text-amber-600 font-medium">Use 8+ characters with uppercase, lowercase, number, and symbol.</p>
                )}
                <label className="block text-xs font-medium text-slate-700">
                  Confirm Password <span className="text-rose-600">*</span>
                  <div className="relative mt-1">
                    <input type={showConfirm ? 'text' : 'password'} required value={signupConfirm} onChange={(e) => { setSignupConfirm(e.target.value); setAuthError(''); }} placeholder="Re-enter password" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm pr-12" />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-2 text-xs text-slate-500">
                      {showConfirm ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>
                {signupConfirm.length > 0 && (
                  <p className={`text-xs font-semibold ${signupPassword === signupConfirm ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {signupPassword === signupConfirm ? 'Passwords match.' : 'Passwords do not match.'}
                  </p>
                )}
                {authError && <p className="text-xs text-rose-600 font-semibold">{authError}</p>}
                <button className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition cursor-pointer">
                  Create account
                </button>
              </form>
            )}

            {authMode === 'verify' && pendingUser && (
              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Email confirmation</p>
                  <h2 className="text-2xl font-bold text-slate-900">Confirm your email</h2>
                </div>
                <p className="text-sm text-slate-600 bg-blue-50 border border-blue-200 rounded-xl p-3">
                  We sent a 6-digit code to <strong>{pendingUser.email}</strong>. Enter it below to activate your account.
                </p>
                <input required autoFocus maxLength={6} value={verifyCode} onChange={(e) => { setVerifyCode(e.target.value); setAuthError(''); }} placeholder="6-digit code" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                {authError && <p className="text-xs text-rose-600 font-semibold">{authError}</p>}
                <button className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer">Verify &amp; continue</button>
                <button type="button" onClick={() => setAuthMode('signup')} className="w-full py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer">Back to Sign Up</button>
              </form>
            )}

            {authMode === 'forgot' && (
              <form onSubmit={handleForgot} className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">Account recovery</p>
                  <h2 className="text-2xl font-bold text-slate-900">Reset your password</h2>
                </div>
                {resetSent ? (
                  <p className="text-sm text-blue-800 bg-blue-50 border border-blue-200 rounded-xl p-3">
                    Password reset instructions have been sent to <strong>{resetEmail}</strong>.
                  </p>
                ) : (
                  <input type="email" required autoFocus value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="yourname@gmail.com" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm" />
                )}
                {authError && <p className="text-xs text-rose-600 font-semibold">{authError}</p>}
                {!resetSent && <button className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm cursor-pointer">Send reset link</button>}
                <button type="button" onClick={() => setAuthMode('signin')} className="w-full py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer">Back to Sign In</button>
              </form>
            )}
          </div>
        </section>
      </div>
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
                onClick={() => { setPage(item.label); setStatusFilter('All'); setSearch(''); }}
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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{page}</h1>
              <p className="text-sm text-slate-500">Manage {page.toLowerCase()} records and live fleet status.</p>
            </div>
            {page !== 'Dashboard' && page !== 'Reports' && (
              <button
                type="button"
                onClick={() => { setEditingRow(null); setModalOpen(true); }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                + Add {page.slice(0, -1).toLowerCase()}
              </button>
            )}
          </div>

          {page === 'Dashboard' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button type="button" onClick={() => setPage('Vehicles')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
                <div className="text-xs font-semibold text-slate-500">Total Vehicles</div>
                <div className="text-3xl font-bold text-slate-900 mt-1">{data.Vehicles.length}</div>
                <div className="text-xs text-emerald-600 mt-1">{data.Vehicles.filter((v) => v.status === 'Available').length} available</div>
              </button>
              <button type="button" onClick={() => setPage('Drivers')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
                <div className="text-xs font-semibold text-slate-500">Active Drivers</div>
                <div className="text-3xl font-bold text-slate-900 mt-1">{data.Drivers.length}</div>
                <div className="text-xs text-blue-600 mt-1">{data.Drivers.filter((d) => d.status === 'On trip').length} on trip</div>
              </button>
              <button type="button" onClick={() => setPage('Trips')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
                <div className="text-xs font-semibold text-slate-500">Active Trips</div>
                <div className="text-3xl font-bold text-slate-900 mt-1">{data.Trips.filter((t) => t.status !== 'Completed').length}</div>
                <div className="text-xs text-amber-600 mt-1">Needs attention</div>
              </button>
              <button type="button" onClick={() => setPage('Maintenance')} className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-400 transition cursor-pointer">
                <div className="text-xs font-semibold text-slate-500">Open Maintenance</div>
                <div className="text-3xl font-bold text-slate-900 mt-1">{data.Maintenance.filter((m) => m.status !== 'Completed').length}</div>
                <div className="text-xs text-slate-500 mt-1">1 in the shop · 1 waiting</div>
              </button>
            </div>
          )}

          {page === 'Reports' && (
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
          )}

          {page !== 'Dashboard' && page !== 'Reports' && (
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
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${page.toLowerCase()}...`}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm w-64"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                    <tr>
                      {Object.keys(currentRows[0] ?? { id: 1, status: '' })
                        .filter((k) => k !== 'id')
                        .map((k) => (
                          <th key={k} className="px-4 py-3 font-semibold">{k}</th>
                        ))}
                      <th className="px-4 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {currentRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        {Object.entries(row)
                          .filter(([k]) => k !== 'id')
                          .map(([k, v]) => (
                            <td key={k} className="px-4 py-3 text-slate-700">
                              {k === 'status' ? <StatusBadge status={String(v)} /> : String(v)}
                            </td>
                          ))}
                        <td className="px-4 py-3 text-right space-x-2">
                          <button type="button" onClick={() => { setEditingRow(row); setModalOpen(true); }} className="text-blue-600 hover:underline font-medium text-xs cursor-pointer">
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!window.confirm('Delete this record?')) return;
                              setData((prev) => ({ ...prev, [page]: prev[page].filter((r) => r.id !== row.id) }));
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
          )}
        </div>
      </main>

      {modalOpen && page !== 'Dashboard' && page !== 'Reports' && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onMouseDown={() => setModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4" onMouseDown={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-slate-900">{editingRow ? 'Edit' : 'Add'} {page.slice(0, -1)}</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const updated: Row = { ...(editingRow ?? { id: Date.now() }) };
                fd.forEach((val, key) => { updated[key] = String(val); });
                setData((prev) => ({
                  ...prev,
                  [page]: editingRow
                    ? prev[page].map((r) => (r.id === editingRow.id ? updated : r))
                    : [updated, ...prev[page]],
                }));
                setModalOpen(false);
              }}
              className="space-y-3"
            >
              {Object.keys(editingRow ?? data[page][0] ?? { status: 'Available' })
                .filter((k) => k !== 'id')
                .map((k) => (
                  <label key={k} className="block text-xs font-semibold text-slate-600 capitalize">
                    {k}
                    <input name={k} defaultValue={String(editingRow?.[k] ?? '')} required className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-normal text-slate-900" />
                  </label>
                ))}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer">Cancel</button>
                <button className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
