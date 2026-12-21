import {
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  LogOut,
  RefreshCw,
  UserCheck,
  UserRound,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AuthUser, SyncStatus } from '../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: AuthUser | null;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  onSignIn: (email: string, password: string) => Promise<void>;
  onRegister: (email: string, password: string, name?: string) => Promise<void>;
  onSignOut: () => void;
  onManualSync: () => Promise<void>;
}

function formatSyncTime(iso: string | null): string {
  if (!iso) return 'Not synced yet';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function AuthModal({
  open,
  onClose,
  user,
  syncStatus,
  lastSyncedAt,
  onSignIn,
  onRegister,
  onSignOut,
  onManualSync,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [syncingNow, setSyncingNow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onSignIn(trimmedEmail, password);
      } else {
        await onRegister(trimmedEmail, password, name.trim() || undefined);
      }
      setPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncNow = async () => {
    setSyncingNow(true);
    try {
      await onManualSync();
    } finally {
      setSyncingNow(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 backdrop-blur-xs md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account and Cloud Sync"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up safe-pb w-full max-w-md rounded-t-3xl border p-5 md:rounded-3xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-3 h-1 w-10 rounded-full md:hidden"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />

        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)' }}
            >
              {user ? <UserCheck className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}
            </span>
            <div>
              <h3 className="text-base font-bold leading-tight">
                {user ? 'Account & Cloud Sync' : 'Sync Your Workouts'}
              </h3>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {user
                  ? 'Backed up securely to Cloudflare D1'
                  : 'Optional — keep local or sync across devices'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--elevated)', color: 'var(--muted)' }}
            aria-label="Close account modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* SIGNED-IN VIEW */}
        {user ? (
          <div className="space-y-4">
            <div className="qf-card-elevated space-y-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">
                    {user.name || user.email.split('@')[0]}
                  </div>
                  <div className="truncate text-xs" style={{ color: 'var(--muted)' }}>
                    {user.email}
                  </div>
                </div>
                <span
                  className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={
                    syncStatus === 'synced'
                      ? { backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }
                      : syncStatus === 'syncing'
                      ? { backgroundColor: 'var(--accent-glow)', color: 'var(--accent-light)' }
                      : { backgroundColor: 'var(--amber-soft)', color: 'var(--amber)' }
                  }
                >
                  {syncStatus === 'offline' ? (
                    <CloudOff className="h-3 w-3" />
                  ) : syncStatus === 'syncing' ? (
                    <RefreshCw className="h-3 w-3 animate-spin" />
                  ) : (
                    <Cloud className="h-3 w-3" />
                  )}
                  <span>
                    {syncStatus === 'synced'
                      ? 'Synced'
                      : syncStatus === 'syncing'
                      ? 'Syncing'
                      : 'Offline'}
                  </span>
                </span>
              </div>

              <div className="border-t pt-2 text-[11px]" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
                Last synced: <span className="tabular-nums font-medium">{formatSyncTime(lastSyncedAt)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={syncingNow || syncStatus === 'syncing'}
                className="qf-btn-primary flex min-h-[46px] items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${syncingNow || syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                <span>Sync Now</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: 'var(--coral-soft)',
                  borderColor: 'rgba(234, 84, 85, 0.30)',
                  color: 'var(--coral)',
                }}
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          /* SIGNED-OUT VIEW: Sign In / Create Account */
          <div>
            <div
              className="mb-4 grid grid-cols-2 gap-1 rounded-2xl p-1"
              style={{ backgroundColor: 'var(--elevated)', border: '1px solid var(--border)' }}
            >
              {(['login', 'register'] as const).map((tab) => {
                const active = mode === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setMode(tab);
                      setError(null);
                    }}
                    className="min-h-[40px] rounded-xl text-xs font-bold transition"
                    style={
                      active
                        ? { background: 'var(--accent-grad)', color: '#FFFFFF' }
                        : { color: 'var(--muted)' }
                    }
                  >
                    {tab === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-xs font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Name (optional)
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Sanjan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="qf-input"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="qf-input"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1 block text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder={mode === 'login' ? 'Enter your password' : 'At least 8 characters'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="qf-input pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl"
                    style={{ color: 'var(--muted)' }}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className="rounded-xl border px-3 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--coral-soft)',
                    borderColor: 'rgba(234, 84, 85, 0.35)',
                    color: 'var(--coral)',
                  }}
                  role="alert"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="qf-btn-primary mt-1 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold disabled:opacity-65"
              >
                {submitting && <RefreshCw className="h-4 w-4 animate-spin" />}
                <span>{mode === 'login' ? 'Sign In & Sync' : 'Create Account'}</span>
              </button>
            </form>

            <button
              type="button"
              onClick={onClose}
              className="mt-3 min-h-[40px] w-full rounded-xl text-xs font-semibold transition hover:opacity-80"
              style={{ color: 'var(--muted)' }}
            >
              Continue in Local-Only Mode
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
