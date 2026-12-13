import { FormEvent, useState } from 'react';

export function AuthPage({
  onLoginSuccess,
}: {
  onLoginSuccess: (profile: { name: string; email: string }) => void;
}) {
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

  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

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

  const handleSignIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') ?? '').trim();
    setAuthError('');
    onLoginSuccess({ name: 'Alex Santos', email: email || 'alex.santos@goldenchoice.ph' });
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
                <input name="email" type="email" required autoFocus placeholder="alex@goldenchoice.ph" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
