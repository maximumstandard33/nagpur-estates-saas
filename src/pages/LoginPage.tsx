import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { ToastMessage } from '@/types';

interface LoginPageProps {
  authLoading: boolean;
  isAuthorized: boolean;
  onEnterDemo: () => void;
  onNotify: (msg: ToastMessage) => void;
}

// Broker authentication page (/login) with Supabase Email/Password sign-in and Demo Sandbox entry
export function LoginPage({ authLoading, isAuthorized, onEnterDemo, onNotify }: LoginPageProps) {
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!authLoading && isAuthorized) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email.trim() || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.');
      return;
    }

    if (!supabase) {
      setError('Supabase environment variables are not configured.');
      return;
    }

    setBusy(true);
    if (mode === 'signin') {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setBusy(false);

      if (signInError) {
        setError(signInError.message);
        return;
      }

      onNotify({ variant: 'success', title: 'Signed in to Broker Studio' });
      navigate('/admin');
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setBusy(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (!data.session) {
      onNotify({
        variant: 'info',
        title: 'Verification email sent',
        description: 'Confirm your email link, then sign in here.',
      });
      setMode('signin');
    } else {
      onNotify({ variant: 'success', title: 'Broker account created' });
      navigate('/admin');
    }
  }

  function handleDemoAccess() {
    onEnterDemo();
    onNotify({
      variant: 'info',
      title: 'Entered Demo Studio',
      description: 'Changes are saved locally in your browser without altering live data.',
    });
    navigate('/admin');
  }

  const buttonLabel = busy
    ? 'Authenticating…'
    : mode === 'signin'
      ? 'Sign In to Live Studio'
      : 'Register Broker Account';

  return (
    <div className="min-h-screen bg-canvas px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Public Storefront
        </Link>

        <div className="mt-6 grid overflow-hidden rounded-3xl border border-hairline bg-white shadow-card md:grid-cols-12">
          <div className="flex flex-col justify-between bg-brand-600 p-8 text-white md:col-span-5 sm:p-10">
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                <Building2 className="h-5 w-5" />
              </div>
              <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.16em] text-brass-300">
                Protected Workspace
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold leading-tight">
                Nagpur Broker CRM &amp; Brand Studio
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                Manage verified property inventory, respond to inbound inquiries, and customize your public storefront theme.
              </p>
            </div>

            <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-white/85">
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brass-300" /> Protected by Supabase Auth &amp; Row-Level Security
              </p>
              <p className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brass-300" /> Instant Demo Sandbox available for recruiters
              </p>
            </div>
          </div>

          <div className="p-8 md:col-span-7 sm:p-10">
            <div className="inline-flex rounded-xl border border-hairline bg-canvas p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                }}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  mode === 'signin' ? 'bg-white text-ink shadow-soft' : 'text-muted hover:text-ink'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                  mode === 'signup' ? 'bg-white text-ink shadow-soft' : 'text-muted hover:text-ink'
                }`}
              >
                Create Broker Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Work Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="broker@nagpurestates.in"
                    className="w-full rounded-xl border border-hairline bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none focus:border-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input
                    required
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-hairline bg-canvas py-2.5 pl-10 pr-3.5 text-sm text-ink outline-none focus:border-brand-500 focus:bg-white"
                  />
                </div>
              </div>

              {!isSupabaseConfigured() && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                  Supabase environment variables are missing. Use Demo Sandbox below to inspect the full Admin Studio.
                </p>
              )}

              {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={busy || !isSupabaseConfigured()}
                className="w-full rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-[0.98] disabled:opacity-50"
              >
                {buttonLabel}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs text-muted">
              <div className="h-px flex-1 bg-hairline" />
              <span>or explore safely</span>
              <div className="h-px flex-1 bg-hairline" />
            </div>

            <button
              type="button"
              onClick={handleDemoAccess}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-5 py-3 text-sm font-semibold text-brand-800 transition hover:bg-brand-100 active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4 text-brand-600" />
              Try Interactive Demo Studio (No Sign-Up Needed)
            </button>
            <p className="mt-2 text-center text-[11px] text-muted">
              Ideal for portfolio reviewers: preloaded with 6 Nagpur properties and sample leads in local sandbox.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
