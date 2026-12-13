import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, X } from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ASSETS } from '../data/seedData';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, navigate, showToast } = useFleet();

  const [email, setEmail] = useState('carlos.mendoza@goldenchoice.ph');
  const [password, setPassword] = useState('FleetCore2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast('error', 'Missing Credentials', 'Enter both your corporate email and password.');
      return;
    }
    loginWithEmail(email);
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      'success',
      'Reset Instructions Dispatched',
      `Password recovery link sent to ${resetEmail}.`
    );
    setResetEmail('');
    setForgotOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas-stone text-ink">
      {/* Left 7 Cols: Obsidian Truck Hero */}
      <section className="lg:w-7/12 relative bg-obsidian text-ivory flex flex-col justify-between p-8 sm:p-12 overflow-hidden min-h-[340px] lg:min-h-screen">
        <ImageWithFallback
          src={ASSETS.heroTruck}
          alt="Golden Choice commercial logistics fleet"
          fallbackText="GOLDEN CHOICE FLEET"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/45" />

        <div className="relative z-10 flex items-center gap-3">
          <ImageWithFallback
            src={ASSETS.logo}
            alt="Golden Choice Logo"
            fallbackText="GC"
            className="h-11 w-auto object-contain"
            fallbackClassName="h-11 w-11 rounded bg-amber text-obsidian text-title-md"
          />
          <div>
            <p className="font-headline font-bold italic text-xl tracking-tight uppercase text-amber-bright leading-none">
              Golden Choice
            </p>
            <p className="text-xs text-border-strong mt-1">
              Saver&apos;s Trade &amp; General Merchandise Corp.
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl my-8 lg:my-0">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber/20 border border-amber/40 text-amber-bright font-mono text-xs mb-4">
            FleetCore PH · Enterprise Command
          </span>
          <h1 className="font-headline text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-ivory">
            Precision Luzon Dispatch &amp; Fleet Operations.
          </h1>
          <p className="font-body text-base text-border-strong mt-4 leading-relaxed">
            Unified GPS transponder monitoring, Petron/Shell/Caltex fuel ledger reconciliation, LTO compliance, and waybill Proof of Delivery in one workspace.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4 pt-6 border-t border-charcoal-border">
          <div>
            <p className="font-headline text-2xl font-bold text-amber-bright tabular-nums">48</p>
            <p className="text-xs text-border-strong mt-0.5">Active Fleet Units</p>
          </div>
          <div>
            <p className="font-headline text-2xl font-bold text-ivory tabular-nums">94.8%</p>
            <p className="text-xs text-border-strong mt-0.5">On-Time Corridor Rate</p>
          </div>
          <div>
            <p className="font-headline text-2xl font-bold text-ivory tabular-nums">24/7</p>
            <p className="text-xs text-border-strong mt-0.5">NLEX / SLEX Telemetry</p>
          </div>
        </div>
      </section>

      {/* Right 5 Cols: Sign In Card */}
      <section className="lg:w-5/12 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-surface border border-border rounded-lg shadow-sm p-8 space-y-6">
          <div>
            <h2 className="font-headline text-2xl font-bold text-dark-navy">
              Sign in to FleetCore PH
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">
              Access your Golden Choice dispatch and fleet ledger workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block font-label text-label-md text-on-surface-variant mb-1.5"
              >
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@goldenchoice.ph"
                  className="w-full pl-9 pr-3 py-2.5 rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block font-label text-label-md text-on-surface-variant"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-label-md text-warning hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 rounded border border-border bg-background text-body-sm focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-dark-navy"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-body-sm text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary"
              />
              <span>Keep me signed in on this dispatch terminal</span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg transition-colors"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-border flex items-center justify-between text-body-sm">
            <span className="text-on-surface-variant">New operations staff?</span>
            <button
              type="button"
              onClick={() => navigate('signup')}
              className="font-label text-label-lg text-primary hover:underline"
            >
              Create Staff Account →
            </button>
          </div>
        </div>
      </section>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 bg-scrim/70 flex items-center justify-center p-4"
          onClick={() => setForgotOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-md bg-surface border border-border rounded-md shadow-xl p-gutter-xl"
          >
            <header className="flex items-start justify-between pb-gutter-md mb-gutter-md border-b border-border">
              <div>
                <h3 className="font-headline text-headline-md text-dark-navy">Reset Password</h3>
                <p className="text-body-sm text-on-surface-variant mt-0.5">
                  Enter your Golden Choice email to receive recovery instructions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <form onSubmit={handleResetPassword} className="space-y-gutter-md">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Corporate Email
                </label>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="carlos.mendoza@goldenchoice.ph"
                  className="w-full rounded border border-border bg-background px-gutter-md py-gutter-sm text-body-sm"
                />
              </div>
              <footer className="flex justify-end gap-gutter-md pt-gutter-md border-t border-border">
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="px-gutter-lg py-gutter-sm rounded border border-border-strong bg-surface font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  Send Reset Link
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
