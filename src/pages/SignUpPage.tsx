import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { ASSETS } from '../data/seedData';
import { UserRole } from '../types/fleet';
import { ImageWithFallback } from '../components/ImageWithFallback';

function formatPhMobile(val: string): string {
  const digits = val.replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('63')) local = local.slice(2);
  if (local.startsWith('0')) local = local.slice(1);
  local = local.slice(0, 10);
  if (!local) return '+63 ';
  const p1 = local.slice(0, 3);
  const p2 = local.slice(3, 6);
  const p3 = local.slice(6, 10);
  return `+63 ${p1}${p2 ? ' ' + p2 : ''}${p3 ? ' ' + p3 : ''}`.trimEnd();
}

export const SignUpPage: React.FC = () => {
  const { registerStaffUser, navigate, showToast } = useFleet();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+63 917 ');
  const [role, setRole] = useState<UserRole>('Dispatcher');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const rules = useMemo(
    () => ({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      number: /\d/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password),
    }),
    [password]
  );

  const passedCount = Object.values(rules).filter(Boolean).length;
  const passwordsMatch = Boolean(password && confirmPassword && password === confirmPassword);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passedCount < 3) {
      showToast('warning', 'Weak Password', 'Satisfy at least 3 password security rules.');
      return;
    }
    if (!passwordsMatch) {
      showToast('error', 'Password Mismatch', 'Password and confirmation do not match.');
      return;
    }
    if (!agreeTerms) {
      showToast('warning', 'Accept Governance Terms', 'Please accept the fleet data policy.');
      return;
    }

    const roleTitleMap: Record<UserRole, string> = {
      Admin: 'Fleet Admin',
      Dispatcher: 'Fleet Dispatcher',
      Viewer: 'Operations Auditor',
    };

    registerStaffUser({
      name: fullName,
      email,
      phone,
      role,
      roleTitle: roleTitleMap[role],
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas-stone text-ink">
      {/* Left 6 Cols: Obsidian Hero + Governance Cards */}
      <section className="lg:w-6/12 relative bg-obsidian text-ivory flex flex-col justify-between p-8 sm:p-12 overflow-hidden min-h-[320px] lg:min-h-screen">
        <ImageWithFallback
          src={ASSETS.heroTruck}
          alt="Golden Choice fleet operations"
          fallbackText="GOLDEN CHOICE"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/75 to-obsidian/50" />

        <div className="relative z-10 flex items-center gap-3">
          <ImageWithFallback
            src={ASSETS.logo}
            alt="Golden Choice Logo"
            fallbackText="GC"
            className="h-10 w-auto object-contain"
            fallbackClassName="h-10 w-10 rounded bg-amber text-obsidian text-title-md"
          />
          <div>
            <p className="font-headline font-bold italic text-lg uppercase text-amber-bright leading-none">
              Golden Choice
            </p>
            <p className="text-xs text-border-strong mt-1">FleetCore PH Staff Onboarding</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg my-6 lg:my-0 space-y-6">
          <h1 className="font-headline text-3xl sm:text-4xl font-bold leading-tight text-ivory">
            Provision Your Operations Credential.
          </h1>
          <div className="space-y-3">
            {[
              {
                title: 'Role-Based Access Control',
                desc: 'Scoped permissions for Admins, Dispatchers, and Auditors.',
              },
              {
                title: 'Real-Time Corridor Telemetry',
                desc: 'Direct visibility into Valenzuela, Clark, Laguna, and Batangas runs.',
              },
              {
                title: 'Immutable Audit Trail',
                desc: 'Every trip dispatch, fuel verification, and POD is signed and logged.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="p-3.5 rounded-lg bg-obsidian/80 border border-charcoal-border flex items-start gap-3"
              >
                <ShieldCheck className="w-5 h-5 text-amber-bright flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-title text-title-sm text-ivory">{card.title}</p>
                  <p className="text-xs text-border-strong mt-0.5">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-border-strong">
          Saver&apos;s Trade &amp; General Merchandise Corporation · Valenzuela City
        </p>
      </section>

      {/* Right 6 Cols: Staff Registration Form */}
      <section className="lg:w-6/12 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-lg bg-surface border border-border rounded-lg shadow-sm p-8 space-y-5">
          <div>
            <h2 className="font-headline text-2xl font-bold text-dark-navy">
              Create Staff Account
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">
              Register an authorized operations account for FleetCore PH.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Bianca Villanueva"
                  className="w-full rounded border border-border bg-background px-3 py-2 text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Corporate Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@goldenchoice.ph"
                  className="w-full rounded border border-border bg-background px-3 py-2 text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Philippine Mobile
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(formatPhMobile(e.target.value))}
                  className="w-full rounded border border-border bg-background px-3 py-2 text-body-sm font-mono focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Department Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded border border-border bg-background px-3 py-2 text-body-sm focus:border-primary focus:outline-none"
                >
                  <option value="Dispatcher">Dispatcher</option>
                  <option value="Admin">Operations Admin</option>
                  <option value="Viewer">Audit Viewer</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 chars"
                    className="w-full rounded border border-border bg-background pl-3 pr-9 py-2 text-body-sm focus:border-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-1">
                  Confirm Password
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded border border-border bg-background px-3 py-2 text-body-sm focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            {/* 4-Rule Password Strength Meter */}
            <div className="p-3 rounded bg-background border border-border space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-on-surface-variant">Password Strength</span>
                <span className="font-mono font-semibold text-dark-navy">
                  {passedCount}/4 rules
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`h-1.5 rounded-full transition-colors ${
                      passedCount >= step
                        ? passedCount >= 3
                          ? 'bg-accent-green'
                          : 'bg-warning'
                        : 'bg-surface-subtle'
                    }`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1 text-[11px] pt-1">
                {[
                  { ok: rules.length, label: '8+ characters' },
                  { ok: rules.upper, label: 'Uppercase letter' },
                  { ok: rules.number, label: 'Numeric digit' },
                  { ok: rules.symbol, label: 'Special symbol' },
                ].map((r) => (
                  <span
                    key={r.label}
                    className={`inline-flex items-center gap-1 ${
                      r.ok ? 'text-accent-green font-medium' : 'text-on-surface-variant'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {r.label}
                  </span>
                ))}
              </div>
              {confirmPassword && (
                <p
                  className={`text-[11px] font-medium ${
                    passwordsMatch ? 'text-accent-green' : 'text-danger'
                  }`}
                >
                  {passwordsMatch ? 'Passwords match' : 'Passwords do not match yet'}
                </p>
              )}
            </div>

            <label className="flex items-start gap-2 text-body-sm text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-1 rounded border-border text-primary focus:ring-primary"
              />
              <span>
                I acknowledge Golden Choice Logistics Corp. fleet telemetry and audit compliance guidelines.
              </span>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded bg-primary text-on-primary hover:bg-dark-navy font-label text-label-lg transition-colors"
            >
              <span>Create Account &amp; Enter Portal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-border flex items-center justify-between text-body-sm">
            <span className="text-on-surface-variant">Already registered?</span>
            <button
              type="button"
              onClick={() => navigate('login')}
              className="font-label text-label-lg text-primary hover:underline"
            >
              Sign In Instead →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
