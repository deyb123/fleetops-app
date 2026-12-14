import React, { useMemo, useState } from 'react';
import { Eye, EyeOff, Lock, UserCog } from 'lucide-react';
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

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+63 917 ');
  const [role, setRole] = useState<UserRole | ''>('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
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
    if (!firstName.trim() || !lastName.trim()) {
      showToast('warning', 'Missing Name', 'Enter both your first name and last name.');
      return;
    }
    if (!role) {
      showToast('warning', 'Select Department', 'Please select your department or operational role.');
      return;
    }
    if (passedCount < 3) {
      showToast('warning', 'Weak Password', 'Satisfy at least 3 password security rules (8+ chars, uppercase, number, symbol).');
      return;
    }
    if (!passwordsMatch) {
      showToast('error', 'Password Mismatch', 'Password and confirmation do not match.');
      return;
    }
    if (!agreeTerms) {
      showToast('warning', 'Accept Security Policies', 'Please confirm your details and agree to company fleet data security policies.');
      return;
    }

    const roleTitleMap: Record<UserRole, string> = {
      Admin: 'Fleet Admin',
      Dispatcher: 'Fleet Dispatcher',
      Viewer: 'Operations Auditor',
    };

    registerStaffUser({
      name: `${firstName.trim()} ${lastName.trim()}`,
      email,
      phone,
      role,
      roleTitle: roleTitleMap[role],
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas-stone text-ink">
      {/* Left 7 Cols: Obsidian Hero */}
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
              Join your fleet operations team.
            </h1>
            <p className="font-body text-sm sm:text-base text-border-strong mt-4 leading-relaxed">
              Create your staff account to log fuel transactions, manage deliveries, update trip schedules, and monitor vehicle readiness.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg bg-white/5 border border-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-ivory font-medium text-sm">
                <Lock className="w-4 h-4 text-amber-bright shrink-0" />
                <span>Enforced Password Security</span>
              </div>
              <p className="text-xs text-border-strong mt-1.5 leading-relaxed">
                Strong credential rules protect company fleet and financial records.
              </p>
            </div>
            <div className="rounded-lg bg-white/5 border border-white/10 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-ivory font-medium text-sm">
                <UserCog className="w-4 h-4 text-amber-bright shrink-0" />
                <span>Department-Scoped Access</span>
              </div>
              <p className="text-xs text-border-strong mt-1.5 leading-relaxed">
                Accounts are provisioned with Staff permissions under Admin oversight.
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

      {/* Right 5 Cols: Sign Up Card */}
      <section className="lg:w-5/12 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="font-headline text-2xl sm:text-3xl font-bold text-dark-navy">
              Create your account
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant mt-1.5">
              Fill in your details below to register for FleetCore PH.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-xl shadow-sm p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="signup-first-name"
                    className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                  >
                    First Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="signup-first-name"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Juan"
                    className="w-full px-3.5 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-last-name"
                    className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                  >
                    Last Name <span className="text-error">*</span>
                  </label>
                  <input
                    id="signup-last-name"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Dela Cruz"
                    className="w-full px-3.5 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="signup-email"
                    className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                  >
                    Work Email <span className="text-error">*</span>
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="juan.delacruz@fleetcore.ph"
                    className="w-full px-3.5 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                  >
                    Contact Number <span className="text-error">*</span>
                  </label>
                  <input
                    id="signup-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(formatPhMobile(e.target.value))}
                    placeholder="+63 917 555 0142"
                    className="w-full px-3.5 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-role"
                  className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                >
                  Department / Operational Role <span className="text-error">*</span>
                </label>
                <select
                  id="signup-role"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole | '')}
                  className="w-full px-3.5 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                >
                  <option value="" disabled>
                    Select department...
                  </option>
                  <option value="Dispatcher">Dispatch &amp; Fleet Operations</option>
                  <option value="Admin">Fleet Administration</option>
                  <option value="Viewer">Finance &amp; Audit</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="signup-password"
                    className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                  >
                    Password <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPass ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create password"
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-dark-navy"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="signup-confirm-password"
                    className="block font-label text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5"
                  >
                    Confirm Password <span className="text-error">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="signup-confirm-password"
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-md border border-border bg-background text-body-sm focus:border-obsidian focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((p) => !p)}
                      aria-label={showConfirmPass ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-dark-navy"
                    >
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-on-surface-variant cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="mt-0.5 rounded border-border text-obsidian focus:ring-obsidian"
                />
                <span>
                  I confirm my details are accurate and agree to company fleet data security policies.
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-obsidian text-ivory hover:bg-obsidian/90 font-label text-sm font-semibold transition-colors"
              >
                Create Account
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-border text-center text-xs text-on-surface-variant">
              <span>Already have an account? </span>
              <button
                type="button"
                onClick={() => navigate('login')}
                className="font-medium text-dark-navy underline hover:text-primary"
              >
                Sign in
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
