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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5F3EF] text-[#1A1C20]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <aside className="hidden lg:flex lg:col-span-7 relative bg-[#121316] text-white overflow-hidden flex-col justify-between p-12">
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(180deg, rgba(18,19,22,0.72) 0%, rgba(18,19,22,0.55) 45%, rgba(18,19,22,0.96) 100%)' }}
        />

        <div className="relative z-10 flex items-center justify-between border-b border-white/20 pb-6">
          <div className="flex items-center gap-4">
            <img src="/gc-logo.jpg" alt="Golden Choice Logo" className="h-12 w-auto rounded-lg bg-white px-2 py-1 object-contain flex-shrink-0" />
            <div>
              <p className="italic font-bold text-2xl tracking-tight text-[#F5C451] leading-none uppercase" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                Golden Choice
              </p>
              <p className="text-xs tracking-widest uppercase text-white/90 mt-1">
                Saver&apos;s Trade and General Merchandise Corporation
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-8 max-w-2xl">
          <div>
            <h2 className="text-4xl xl:text-5xl font-bold leading-tight text-white" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              Centralized fleet control for Philippine logistics.
            </h2>
            <p className="text-base text-white/85 mt-4 leading-relaxed max-w-xl">
              Monitor active vehicles, driver assignments, trip dispatches, fuel consumption, and preventive maintenance from one unified platform.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/20">
            <div className="bg-[#1C1E24]/85 border border-white/15 rounded-lg p-5">
              <p className="font-semibold text-sm text-[#F5C451] mb-1.5">Role-Based Access Control</p>
              <p className="text-xs text-white/80 leading-relaxed">Admin and Staff permissions for dispatch and fleet operations.</p>
            </div>
            <div className="bg-[#1C1E24]/85 border border-white/15 rounded-lg p-5">
              <p className="font-semibold text-sm text-[#F5C451] mb-1.5">Live Dispatch &amp; Telemetry</p>
              <p className="text-xs text-white/80 leading-relaxed">Real-time trip status, maintenance alerts, and delivery tracking.</p>
            </div>
          </div>

          <p className="text-xs tracking-wide uppercase text-white/75">
            FleetCore PH · Enterprise Fleet Management System
          </p>
        </div>
      </aside>

      <main className="lg:col-span-5 flex flex-col items-center justify-center p-6 sm:p-10 bg-[#F5F3EF]">
        <div className="w-full max-w-md space-y-6">
          <div className="flex lg:hidden flex-col items-center text-center mb-2">
            <img src="/gc-logo.jpg" alt="Golden Choice Logo" className="h-12 w-auto rounded-lg object-contain" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-[#1A1C20]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              {authMode === 'signin'
                ? 'Sign in to your account'
                : authMode === 'signup'
                  ? 'Create an account'
                  : authMode === 'verify'
                    ? 'Confirm your email'
                    : 'Reset Password'}
            </h1>
            <p className="text-sm text-[#5B606B] mt-1.5">
              {authMode === 'signin'
                ? 'Enter your work email and password to continue.'
                : authMode === 'signup'
                  ? 'Fill in your details to register your Golden Choice account.'
                  : authMode === 'verify'
                    ? 'Enter the 6-digit verification code sent to your email.'
                    : 'Enter your work email to receive a password reset link.'}
            </p>
          </div>

          <section className="bg-white border border-[#DFDBD2] rounded-xl p-7 shadow-sm space-y-5">
            {(authMode === 'signin' || authMode === 'signup') && (
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F5F3EF] rounded-lg">
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setAuthMode('signin'); }}
                  className={`py-2 text-xs font-semibold rounded-md transition cursor-pointer ${authMode === 'signin' ? 'bg-[#121316] text-white' : 'text-[#5B606B]'}`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setAuthMode('signup'); }}
                  className={`py-2 text-xs font-semibold rounded-md transition cursor-pointer ${authMode === 'signup' ? 'bg-[#121316] text-white' : 'text-[#5B606B]'}`}
                >
                  Sign Up
                </button>
              </div>
            )}

            {authMode === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="block font-semibold text-xs uppercase tracking-wider text-[#1A1C20] mb-1.5">
                    Email Address <span className="text-[#C93B3B]">*</span>
                  </label>
                  <input name="email" type="email" required autoFocus placeholder="carlos.mendoza@fleetcore.ph" className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm text-[#1A1C20] focus:outline-none focus:border-[#D99B26]" />
                </div>
                <div>
                  <label className="block font-semibold text-xs uppercase tracking-wider text-[#1A1C20] mb-1.5">
                    Password <span className="text-[#C93B3B]">*</span>
                  </label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} required placeholder="Enter your password" className="w-full px-3.5 py-2.5 pr-12 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm text-[#1A1C20] focus:outline-none focus:border-[#D99B26]" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2.5 text-xs font-medium text-[#5B606B] hover:text-[#1A1C20]">
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <div className="flex justify-end mt-2">
                    <button type="button" onClick={() => { setResetSent(false); setAuthError(''); setAuthMode('forgot'); }} className="font-semibold text-xs text-[#1A1C20] hover:text-[#D99B26] underline cursor-pointer">
                      Forgot password?
                    </button>
                  </div>
                </div>
                <button className="w-full py-3 px-4 rounded-lg bg-[#121316] text-white hover:bg-[#D99B26] hover:text-[#121316] font-semibold text-sm transition-colors cursor-pointer">
                  Sign In
                </button>
              </form>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block text-xs font-semibold text-[#1A1C20]">
                    First Name <span className="text-[#C93B3B]">*</span>
                    <input name="firstName" required placeholder="Alex" className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm font-normal" />
                  </label>
                  <label className="block text-xs font-semibold text-[#1A1C20]">
                    Middle Name
                    <input name="middleName" placeholder="Optional" className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm font-normal" />
                  </label>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <label className="col-span-2 block text-xs font-semibold text-[#1A1C20]">
                    Last Name <span className="text-[#C93B3B]">*</span>
                    <input name="lastName" required placeholder="Santos" className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm font-normal" />
                  </label>
                  <label className="block text-xs font-semibold text-[#1A1C20]">
                    Ext.
                    <input name="extension" placeholder="Jr., III" className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm font-normal" />
                  </label>
                </div>
                <label className="block text-xs font-semibold text-[#1A1C20]">
                  Email <span className="text-[#C93B3B]">*</span>
                  <input name="email" type="email" required placeholder="alex@gmail.com" className="mt-1 w-full px-3 py-2 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm font-normal" />
                </label>
                <label className="block text-xs font-semibold text-[#1A1C20]">
                  Password <span className="text-[#C93B3B]">*</span>
                  <div className="relative mt-1">
                    <input type={showPassword ? 'text' : 'password'} required value={signupPassword} onChange={(e) => { setSignupPassword(e.target.value); setAuthError(''); }} placeholder="8+ chars, A-Z, a-z, 0-9, symbol" className="w-full px-3 py-2 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm font-normal pr-12" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-2 text-xs text-[#5B606B]">
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>
                {signupPassword.length > 0 && !strongPasswordRegex.test(signupPassword) && (
                  <p className="text-xs text-[#D99B26] font-medium">Use 8+ characters with uppercase, lowercase, number, and symbol.</p>
                )}
                <label className="block text-xs font-semibold text-[#1A1C20]">
                  Confirm Password <span className="text-[#C93B3B]">*</span>
                  <div className="relative mt-1">
                    <input type={showConfirm ? 'text' : 'password'} required value={signupConfirm} onChange={(e) => { setSignupConfirm(e.target.value); setAuthError(''); }} placeholder="Re-enter password" className="w-full px-3 py-2 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm font-normal pr-12" />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-2 text-xs text-[#5B606B]">
                      {showConfirm ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </label>
                {signupConfirm.length > 0 && (
                  <p className={`text-xs font-semibold ${signupPassword === signupConfirm ? 'text-emerald-700' : 'text-[#C93B3B]'}`}>
                    {signupPassword === signupConfirm ? 'Passwords match.' : 'Passwords do not match.'}
                  </p>
                )}
                {authError && <p className="text-xs text-[#C93B3B] font-semibold">{authError}</p>}
                <button className="w-full py-2.5 rounded-lg bg-[#121316] text-white hover:bg-[#D99B26] hover:text-[#121316] font-semibold text-sm transition-colors cursor-pointer">
                  Create account
                </button>
              </form>
            )}

            {authMode === 'verify' && pendingUser && (
              <form onSubmit={handleVerify} className="space-y-4">
                <p className="text-sm text-[#1A1C20] bg-[#F5F3EF] border border-[#DFDBD2] rounded-lg p-3">
                  We sent a 6-digit code to <strong>{pendingUser.email}</strong>. Enter it below to activate your account.
                </p>
                <input required autoFocus maxLength={6} value={verifyCode} onChange={(e) => { setVerifyCode(e.target.value); setAuthError(''); }} placeholder="6-digit code" className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm" />
                {authError && <p className="text-xs text-[#C93B3B] font-semibold">{authError}</p>}
                <button className="w-full py-2.5 rounded-lg bg-[#121316] text-white hover:bg-[#D99B26] hover:text-[#121316] font-semibold text-sm cursor-pointer">Verify &amp; continue</button>
                <button type="button" onClick={() => setAuthMode('signup')} className="w-full py-2 rounded-lg border border-[#DFDBD2] text-sm font-semibold text-[#5B606B] cursor-pointer">Back to Sign Up</button>
              </form>
            )}

            {authMode === 'forgot' && (
              <form onSubmit={handleForgot} className="space-y-4">
                {resetSent ? (
                  <p className="text-sm text-[#1A1C20] bg-[#F5F3EF] border border-[#DFDBD2] rounded-lg p-3">
                    Password reset instructions have been sent to <strong>{resetEmail}</strong>.
                  </p>
                ) : (
                  <input type="email" required autoFocus value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} placeholder="name@fleetcore.ph" className="w-full px-3.5 py-2.5 rounded-lg border border-[#DFDBD2] bg-[#F5F3EF]/50 text-sm" />
                )}
                {authError && <p className="text-xs text-[#C93B3B] font-semibold">{authError}</p>}
                {!resetSent && <button className="w-full py-2.5 rounded-lg bg-[#121316] text-white hover:bg-[#D99B26] hover:text-[#121316] font-semibold text-sm cursor-pointer">Send Reset Link</button>}
                <button type="button" onClick={() => setAuthMode('signin')} className="w-full py-2 rounded-lg border border-[#DFDBD2] text-sm font-semibold text-[#5B606B] cursor-pointer">Back to Sign In</button>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
