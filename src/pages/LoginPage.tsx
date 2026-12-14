import React, { useState } from 'react';
import { Eye, EyeOff, MapPin, ShieldCheck, X } from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ASSETS } from '../data/seedData';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, navigate, showToast } = useFleet();

  const [email, setEmail] = useState('carlos.mendoza@fleetcore.ph');
  const [password, setPassword] = useState('FleetCore2026!');
  const [showPassword, setShowPassword] = useState(false);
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
            className="h-10 w-auto object-contain"
            fallbackClassName="h-10 w-10 rounded bg-amber text-obsidian text-title-md"
          />
          <div>
            <p className="font-headline font-bold italic text-lg tracking-tight uppercase text-amber-bright leading-none">
              Golden Choice
            </p>
            <p className="text-[11px] uppercase tracking-wider text-border-strong mt-1">
              Saver&apos;s Trade and General Merchandise Corporation
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl my-8 lg:my-0 space-y-6">
          <div>
            <h1 className="font-headline text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight leading-[1.15] text-ivory">
              Centralized fleet control for Philippine logistics.
            </h1>
            <p className="font-body text-sm sm:text-base text-border-strong mt-4 leading-relaxed">
              Monitor active vehicles, driver assignments, trip dispatches, fuel consumption, and preventive maintenance from one unified platform.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg bg-white/5 border border-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-ivory font-medium text-sm">
                <ShieldCheck className="w-4 h-4 text-amber-bright shrink-0" />
                <span>Role-Based Access Control</span>
              </div>
              <p className="text-xs text-border-strong mt-1.5 leading-relaxed">
                Admin and Staff permissions enforced by Firebase Authentication.
              </p>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-ivory font-medium text-sm">
                <MapPin className="w-4 h-4 text-amber-bright shrink-0" />
                <span>Live Dispatch &amp; GPS Telemetry</span>
              </div>
              <p className="text-xs text-border-strong mt-1.5 leading-relaxed">
                Real-time trip status, maintenance alerts, and delivery tracking.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-4">
          <p className="font-mono text-[11px] uppercase tracking-widest text-border-strong/80">
            FLEETCORE PH · ENTERPRISE FLEET MANAGEMENT SYSTEM
          </p>
        </div>
      </section>

      {/* Right 5 Cols: Sign In Card */}
      <section className="lg:w-5/12 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-dark-navy">
              Sign in to your account
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1.5">
              Enter your work email and password to continue.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl shadow-sm p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                >
                  Email Address <span className="text-error">*</span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="carlos.mendoza@fleetcore.ph"
                  className="w-full px-3.5 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                >
                  Password <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-dark-navy"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex justify-end mt-1.5">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-xs font-medium text-ink hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-obsidian text-ivory hover:bg-obsidian/90 font-label text-sm font-semibold transition-colors"
              >
                Sign In
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-border text-center text-xs text-on-surface-variant">
              <span>Need a staff account? </span>
              <button
                type="button"
                onClick={() => navigate('signup')}
                className="font-medium text-dark-navy underline hover:text-primary"
              >
                Create an account
              </button>
            </div>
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
