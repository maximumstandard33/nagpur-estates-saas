import { useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { AlertCircle, ArrowLeft, CheckCircle2, Info, X } from 'lucide-react';
import { getDemoMode, setDemoMode as saveDemoMode } from '@/lib/api';
import { getShortlistIds, saveShortlistIds } from '@/lib/helpers';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { AdminPage } from '@/pages/AdminPage';
import { LoginPage } from '@/pages/LoginPage';
import { PropertyDetailPage } from '@/pages/PropertyDetailPage';
import { StorefrontPage } from '@/pages/StorefrontPage';
import type { Property, ToastMessage } from '@/types';

const MAX_COMPARE_PROPERTIES = 3;

// Simple 404 screen shown when a visitor navigates to an unknown URL
function NotFoundScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="max-w-md rounded-2xl border border-hairline bg-white p-8 text-center shadow-card">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-brand-700">404 · Not Found</p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-ink">Page Unavailable</h1>
        <p className="mt-2 text-sm text-muted">The route you requested does not exist on this storefront.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Storefront
        </Link>
      </div>
    </div>
  );
}

// Root application holding shared auth session, compare shortlist, toast banner, and page routes
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [demoMode, setDemoMode] = useState<boolean>(() => getDemoMode());
  const [shortlistIds, setShortlistIds] = useState<string[]>(() => getShortlistIds());
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Check if the broker is already logged into Supabase and listen for login/logout events
  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setDemoMode(false);
        saveDemoMode(false);
      }
    });

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Show a temporary notification in the bottom-right corner
  function showToast(msg: ToastMessage) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 4000);
  }

  function handleEnterDemo() {
    setDemoMode(true);
    saveDemoMode(true);
  }

  async function handleSignOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setDemoMode(false);
    saveDemoMode(false);
  }

  // Toggle a property inside the visitor's 3-property compare list (persisted in localStorage)
  function handleToggleShortlist(property: Property) {
    if (shortlistIds.includes(property.id)) {
      const next = shortlistIds.filter((id) => id !== property.id);
      setShortlistIds(next);
      saveShortlistIds(next);
      showToast({ variant: 'success', title: 'Removed from Compare', description: property.title });
      return;
    }

    if (shortlistIds.length >= MAX_COMPARE_PROPERTIES) {
      showToast({
        variant: 'info',
        title: 'Compare list is full (max 3)',
        description: 'Remove one residence from Compare before adding another.',
      });
      return;
    }

    const next = [...shortlistIds, property.id];
    setShortlistIds(next);
    saveShortlistIds(next);
    showToast({ variant: 'success', title: 'Added to Compare', description: property.title });
  }

  function handleRemoveShortlist(id: string) {
    const next = shortlistIds.filter((item) => item !== id);
    setShortlistIds(next);
    saveShortlistIds(next);
  }

  function handleClearShortlist() {
    setShortlistIds([]);
    saveShortlistIds([]);
  }

  const isAuthorized = Boolean(user) || demoMode;

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <StorefrontPage
              demoMode={demoMode}
              isAuthorized={isAuthorized}
              shortlistIds={shortlistIds}
              onToggleShortlist={handleToggleShortlist}
              onRemoveShortlist={handleRemoveShortlist}
              onClearShortlist={handleClearShortlist}
              onNotify={showToast}
            />
          }
        />
        <Route
          path="/properties/:id"
          element={
            <PropertyDetailPage
              demoMode={demoMode}
              isAuthorized={isAuthorized}
              shortlistIds={shortlistIds}
              onToggleShortlist={handleToggleShortlist}
              onRemoveShortlist={handleRemoveShortlist}
              onClearShortlist={handleClearShortlist}
              onNotify={showToast}
            />
          }
        />
        <Route
          path="/login"
          element={
            <LoginPage
              authLoading={authLoading}
              isAuthorized={isAuthorized}
              onEnterDemo={handleEnterDemo}
              onNotify={showToast}
            />
          }
        />
        <Route
          path="/admin"
          element={
            <AdminPage
              authLoading={authLoading}
              isAuthorized={isAuthorized}
              userEmail={user?.email ?? null}
              demoMode={demoMode}
              onSignOut={handleSignOut}
              onNotify={showToast}
            />
          }
        />
        <Route path="*" element={<NotFoundScreen />} />
      </Routes>

      {/* Single clean toast banner without Context boilerplate */}
      {toast && (
        <div
          aria-live="polite"
          className="fixed bottom-4 right-4 z-[80] w-full max-w-sm px-4 sm:px-0 print:hidden"
        >
          <div className="flex items-start gap-3 rounded-xl border border-hairline bg-white px-4 py-3 shadow-lift animate-slide-down">
            <span className="mt-0.5 shrink-0">
              {toast.variant === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              {toast.variant === 'error' && <AlertCircle className="h-4 w-4 text-red-600" />}
              {toast.variant === 'info' && <Info className="h-4 w-4 text-brand-600" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{toast.title}</p>
              {toast.description && <p className="mt-0.5 text-xs text-muted">{toast.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-md p-1 text-muted hover:bg-stonebg hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </BrowserRouter>
  );
}
