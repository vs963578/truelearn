import { FormEvent, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

export interface AdminSession {
  token: string;
  username: string;
  mode: 'env' | 'claimed';
}

interface DjangoAdminLoginProps {
  adminSession: AdminSession | null;
  firebaseUser: User | null;
  permissionDenied: boolean;
  firebaseSigningIn: boolean;
  firebaseAuthError: string | null;
  onAdminAuthenticated: (session: AdminSession) => void;
  onAdminLogout: () => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onFirebaseSignOut: () => Promise<void>;
  onNavigatePublic: () => void;
  portalPath?: string;
}

type AuthMode = 'loading' | 'unconfigured' | 'env' | 'claimed';

export function DjangoAdminLogin({
  adminSession,
  firebaseUser,
  permissionDenied,
  firebaseSigningIn,
  firebaseAuthError,
  onAdminAuthenticated,
  onAdminLogout,
  onGoogleSignIn,
  onFirebaseSignOut,
  onNavigatePublic,
  portalPath = '/crm',
}: DjangoAdminLoginProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('loading');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadStatus() {
      try {
        const headers: Record<string, string> = {};
        if (adminSession?.token) {
          headers.Authorization = `Bearer ${adminSession.token}`;
        }
        const res = await fetch('/api/admin/auth/status', { headers });
        if (!res.ok) {
          throw new Error('Unable to reach authentication server.');
        }
        const data = (await res.json()) as {
          mode?: 'env' | 'claimed' | 'unconfigured';
          authenticated?: boolean;
          username?: string | null;
        };
        if (!active) return;
        setAuthMode(data.mode ?? 'unconfigured');
      } catch {
        if (!active) return;
        setAuthMode('unconfigured');
        setErrorMessage('Unable to verify admin auth status. Please refresh and try again.');
      }
    }
    void loadStatus();
    return () => {
      active = false;
    };
  }, [adminSession?.token]);

  async function handleSetupSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        mode?: 'env' | 'claimed';
        error?: string;
      };
      if (!res.ok || !data.token || !data.username) {
        setErrorMessage(data.error || 'Unable to create admin account.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      setAuthMode('claimed');
      onAdminAuthenticated({
        token: data.token,
        username: data.username,
        mode: data.mode ?? 'claimed',
      });
    } catch {
      setErrorMessage('Network error while creating admin credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        username?: string;
        mode?: 'env' | 'claimed';
        error?: string;
      };
      if (!res.ok || !data.token || !data.username) {
        setErrorMessage(
          data.error ||
            'Please enter the correct username and password for a staff account. Note that both fields may be case-sensitive.',
        );
        return;
      }
      setPassword('');
      onAdminAuthenticated({
        token: data.token,
        username: data.username,
        mode: data.mode ?? 'claimed',
      });
    } catch {
      setErrorMessage('Network error while verifying credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  const awaitingDatabaseConnect = Boolean(adminSession) && (!firebaseUser || permissionDenied);

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-[#333333] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-[440px] bg-white border border-[#cccccc] rounded-[4px] shadow-xs overflow-hidden">
        {/* Classic Django Administration Header Bar */}
        <div className="bg-[#417690] px-5 py-3.5 flex items-center justify-between gap-3">
          <h1 className="text-[19px] font-normal tracking-tight text-[#f5dd5d] leading-tight">
            Django administration
          </h1>
          <span className="text-[11px] text-[#c4dce8] font-medium whitespace-nowrap">
            StudiesCorner CRM
          </span>
        </div>

        <div className="p-6">
          {authMode === 'loading' ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-[#417690]" />
              <span>Checking administration session...</span>
            </div>
          ) : awaitingDatabaseConnect ? (
            /* Step 2: Admin User ID & Password Verified -> Connect Authorized Firebase Account */
            <div className="space-y-4">
              <div className="rounded-[4px] bg-[#edf7ed] border border-[#b7dfb9] px-3.5 py-2.5 text-xs text-[#1e4620] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2e7d32]" />
                <span>
                  Staff login verified for{' '}
                  <strong className="font-semibold">{adminSession?.username}</strong>.
                </span>
              </div>

              {permissionDenied && firebaseUser ? (
                <div className="rounded-[4px] bg-[#fff5f5] border border-[#ba2121] px-3.5 py-2.5 text-xs text-[#ba2121] leading-relaxed">
                  Signed in database account{' '}
                  <strong className="font-semibold">{firebaseUser.email}</strong> does not have{' '}
                  {portalPath === '/admin' ? 'Admin Portal' : 'Leads CRM'} access. Switch to your
                  authorized Google account.
                </div>
              ) : (
                <p className="text-xs text-[#555555] leading-relaxed">
                  Complete one-click verification with your authorized Google database account to
                  unlock live Firestore records.
                </p>
              )}

              {firebaseAuthError && (
                <div className="rounded-[4px] bg-[#fff5f5] border border-[#ba2121] px-3.5 py-2 text-xs text-[#ba2121]">
                  {firebaseAuthError}
                </div>
              )}

              <div className="pt-1 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void onGoogleSignIn()}
                  disabled={firebaseSigningIn}
                  className="w-full py-2.5 px-4 bg-[#417690] hover:bg-[#205067] text-white text-xs font-medium rounded-[4px] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {firebaseSigningIn ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  <span>
                    {permissionDenied
                      ? 'Switch Authorized Google Account'
                      : 'Connect Authorized Google Account'}
                  </span>
                </button>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  {firebaseUser && (
                    <button
                      type="button"
                      onClick={() => void onFirebaseSignOut()}
                      className="text-[#417690] hover:text-[#205067] underline underline-offset-2 cursor-pointer"
                    >
                      Sign out Google
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void onAdminLogout()}
                    className="text-[#666666] hover:text-[#333333] inline-flex items-center gap-1 ml-auto cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log out admin</span>
                  </button>
                </div>
              </div>
            </div>
          ) : authMode === 'unconfigured' ? (
            /* First-Run Superuser Setup (when ADMIN_USERNAME / ADMIN_PASSWORD secrets are unset) */
            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div className="rounded-[4px] bg-[#eef5f9] border border-[#bdd4e1] px-3.5 py-2.5 text-xs text-[#205067] leading-relaxed">
                <strong className="font-semibold">Initial Superuser Setup:</strong> Create your
                Admin User ID and Password to secure{' '}
                <code className="font-mono text-[11px]">{portalPath}</code>.
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-[4px] bg-[#fff5f5] border border-[#ba2121] px-3.5 py-2.5 text-xs text-[#ba2121] font-medium leading-relaxed"
                >
                  {errorMessage}
                </div>
              )}

              <div>
                <label
                  htmlFor="django-setup-username"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  User ID (Username):
                </label>
                <input
                  id="django-setup-username"
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder="e.g. admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-[#333333] bg-white border border-[#cccccc] rounded-[4px] focus:outline-none focus:border-[#417690] focus:ring-1 focus:ring-[#417690]"
                />
              </div>

              <div>
                <label
                  htmlFor="django-setup-password"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Password:
                </label>
                <div className="relative">
                  <input
                    id="django-setup-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 pr-9 text-sm text-[#333333] bg-white border border-[#cccccc] rounded-[4px] focus:outline-none focus:border-[#417690] focus:ring-1 focus:ring-[#417690]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#333333] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="django-setup-confirm"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Password confirmation:
                </label>
                <input
                  id="django-setup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-[#333333] bg-white border border-[#cccccc] rounded-[4px] focus:outline-none focus:border-[#417690] focus:ring-1 focus:ring-[#417690]"
                />
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-[#417690] hover:bg-[#205067] text-white text-xs font-medium rounded-[4px] transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Create Admin &amp; Log in</span>
                </button>
              </div>
            </form>
          ) : (
            /* Classic Django Administration User ID & Password Login */
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-[4px] bg-[#fff5f5] border border-[#ba2121] px-3.5 py-2.5 text-xs text-[#ba2121] font-medium leading-relaxed"
                >
                  {errorMessage}
                </div>
              )}

              <div>
                <label
                  htmlFor="id_username"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Username:
                </label>
                <input
                  id="id_username"
                  name="username"
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  placeholder="Enter admin user ID"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-[#333333] bg-white border border-[#cccccc] rounded-[4px] focus:outline-none focus:border-[#417690] focus:ring-1 focus:ring-[#417690]"
                />
              </div>

              <div>
                <label
                  htmlFor="id_password"
                  className="block text-xs font-semibold text-[#333333] mb-1.5"
                >
                  Password:
                </label>
                <div className="relative">
                  <input
                    id="id_password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 pr-9 text-sm text-[#333333] bg-white border border-[#cccccc] rounded-[4px] focus:outline-none focus:border-[#417690] focus:ring-1 focus:ring-[#417690]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#333333] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-2 bg-[#417690] hover:bg-[#205067] text-white text-xs font-medium rounded-[4px] transition-colors inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Log in</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={onNavigatePublic}
          className="text-xs text-[#417690] hover:text-[#205067] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to StudiesCorner Website</span>
        </button>
      </div>
    </div>
  );
}
