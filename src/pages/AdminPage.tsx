import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Home,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Palette,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AdminLeads } from '@/components/AdminLeads';
import { AdminProperties } from '@/components/AdminProperties';
import { AdminStudio } from '@/components/AdminStudio';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { getAdminData, resetDemoData, seedSampleProperties } from '@/lib/api';
import { formatINR } from '@/lib/helpers';
import { applyTheme } from '@/lib/theme';
import type { BrokerProfile, Lead, Property, ToastMessage } from '@/types';

type AdminTab = 'overview' | 'properties' | 'leads' | 'studio';

interface AdminPageProps {
  authLoading: boolean;
  isAuthorized: boolean;
  userEmail: string | null;
  demoMode: boolean;
  onSignOut: () => Promise<void>;
  onNotify: (msg: ToastMessage) => void;
}

// Protected Broker CRM workspace (/admin) — redirects to /login if not signed in or in Demo Mode
export function AdminPage({
  authLoading,
  isAuthorized,
  userEmail,
  demoMode,
  onSignOut,
  onNotify,
}: AdminPageProps) {
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [profile, setProfile] = useState<BrokerProfile | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  // Load broker profile, listings, and leads whenever authorized or refreshed
  useEffect(() => {
    if (!isAuthorized) return;
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError('');
      const res = await getAdminData(demoMode);
      if (!active) return;

      if (!res.ok) {
        setLoadError(res.error ?? 'Could not load workspace.');
        setLoading(false);
        return;
      }

      setProfile(res.profile);
      setProperties(res.properties);
      setLeads(res.leads);
      if (res.profile?.theme_color) {
        applyTheme(res.profile.theme_color);
      }
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [isAuthorized, demoMode, reloadTick]);

  function refreshData() {
    setReloadTick((prev) => prev + 1);
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
        Verifying session…
      </div>
    );
  }

  // Block direct access to /admin unless logged in or exploring Demo Mode
  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  async function handleSeedSample() {
    setSeeding(true);
    const res = await seedSampleProperties();
    setSeeding(false);
    if (!res.ok) {
      onNotify({ variant: 'error', title: 'Seeding failed', description: res.error });
      return;
    }
    onNotify({ variant: 'success', title: `Added ${res.count} Nagpur properties` });
    refreshData();
  }

  function handleResetDemo() {
    resetDemoData();
    setConfirmReset(false);
    onNotify({ variant: 'info', title: 'Demo workspace restored to defaults' });
    refreshData();
  }

  async function handleSignOut() {
    await onSignOut();
    navigate('/');
  }

  // Compute overview KPI figures
  const portfolioValue = properties.reduce((total, p) => total + (p.price || 0), 0);
  const newCount = leads.filter((l) => l.status === 'new').length;
  const contactedCount = leads.filter((l) => l.status === 'contacted').length;
  const closedCount = leads.filter((l) => l.status === 'closed').length;
  const conversionRate = leads.length > 0 ? Math.round((closedCount / leads.length) * 100) : 0;

  // Group property counts by Nagpur locality
  const localityStats: Array<{ name: string; count: number }> = [];
  for (const prop of properties) {
    const existing = localityStats.find((item) => item.name === prop.location);
    if (existing) {
      existing.count += 1;
    } else {
      localityStats.push({ name: prop.location, count: 1 });
    }
  }
  localityStats.sort((a, b) => b.count - a.count);

  const navItems: Array<{ key: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'properties', label: 'Properties', icon: <Home className="h-4 w-4" /> },
    { key: 'leads', label: 'Leads Pipeline', icon: <Users className="h-4 w-4" />, badge: newCount },
    { key: 'studio', label: 'Brand Studio', icon: <Palette className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* Sidebar Navigation */}
        <aside className="border-b border-hairline bg-white lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-b-0 lg:border-r">
          <div className="p-4 lg:p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate font-serif text-lg font-bold leading-none text-ink">
                  {profile?.company_name ?? 'Broker Studio'}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  CRM &amp; Storefront
                </p>
              </div>
            </div>

            <div className="mt-4">
              {demoMode ? (
                <span className="inline-flex w-full items-center gap-1.5 rounded-lg border border-brass-300 bg-brass-100/70 px-2.5 py-1.5 text-[11px] font-semibold text-brass-700">
                  <Sparkles className="h-3.5 w-3.5" /> Demo Sandbox (Local)
                </span>
              ) : (
                <span className="inline-flex w-full items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-[11px] font-semibold text-brand-700">
                  Live Supabase · {userEmail ?? 'Authenticated'}
                </span>
              )}
            </div>

            <nav className="mt-5 flex gap-1.5 overflow-x-auto lg:flex-col lg:gap-1">
              {navItems.map((item) => {
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                      active ? 'bg-brand-600 text-white shadow-soft' : 'text-muted hover:bg-stonebg hover:text-ink'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white/25 text-white' : 'bg-brass-100 text-brass-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden space-y-2 border-t border-hairline p-4 lg:block">
            <Link
              to="/"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-hairline bg-canvas px-3 py-2 text-xs font-semibold text-ink transition hover:bg-stonebg"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Public Storefront
            </Link>
            {demoMode && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-hairline px-3 py-2 text-xs font-semibold text-muted transition hover:bg-stonebg hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
              </button>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" /> {demoMode ? 'Exit Demo' : 'Sign Out'}
            </button>
          </div>
        </aside>

        {/* Main Admin Content */}
        <div className="flex-1">
          <div className="flex items-center justify-between border-b border-hairline bg-white px-4 py-3 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
              <ExternalLink className="h-3.5 w-3.5" /> Storefront
            </Link>
            <div className="flex items-center gap-2">
              {demoMode && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="rounded-lg border border-hairline px-2.5 py-1.5 text-xs font-semibold text-muted"
                >
                  Reset Demo
                </button>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600"
              >
                {demoMode ? 'Exit Demo' : 'Sign Out'}
              </button>
            </div>
          </div>

          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            {loadError && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                {loadError}
              </div>
            )}
            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-28 animate-pulse rounded-2xl border border-hairline bg-white" />
                ))}
              </div>
            ) : (
              <>
                {tab === 'overview' && (
                  <div className="space-y-6 animate-fade-in">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">Executive Summary</p>
                      <h1 className="mt-1 font-serif text-3xl font-bold text-ink">Brokerage Overview</h1>
                    </div>

                    {!demoMode && properties.length === 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5">
                        <div>
                          <p className="flex items-center gap-1.5 text-sm font-bold text-brand-800">
                            <Sparkles className="h-4 w-4" /> Your live database has 0 properties
                          </p>
                          <p className="mt-1 text-xs text-brand-700">
                            Seed 6 realistic Nagpur residences into Supabase in one click, or add your own listing manually.
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={seeding}
                          onClick={handleSeedSample}
                          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                        >
                          {seeding ? 'Seeding…' : 'Seed 6 Nagpur Listings'}
                        </button>
                      </div>
                    )}

                    {/* KPI Strip */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-2xl border border-hairline bg-white p-5 shadow-soft">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted">Active Listings</span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                            <Home className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-3 font-mono text-2xl font-bold text-ink tabular">{properties.length}</p>
                      </div>

                      <div className="rounded-2xl border border-hairline bg-white p-5 shadow-soft">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted">Portfolio Value</span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                            <IndianRupee className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-3 font-mono text-2xl font-bold text-ink tabular">{formatINR(portfolioValue)}</p>
                      </div>

                      <div className="rounded-2xl border border-hairline bg-white p-5 shadow-soft">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted">Total Inquiries</span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                            <Users className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-3 font-mono text-2xl font-bold text-ink tabular">{leads.length}</p>
                        <p className="mt-1 text-[11px] font-medium text-muted">{newCount} awaiting call</p>
                      </div>

                      <div className="rounded-2xl border border-hairline bg-white p-5 shadow-soft">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted">Deal Conversion</span>
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                            <TrendingUp className="h-4 w-4" />
                          </span>
                        </div>
                        <p className="mt-3 font-mono text-2xl font-bold text-ink tabular">{conversionRate}%</p>
                        <p className="mt-1 text-[11px] font-medium text-muted">{closedCount} closed deals</p>
                      </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      {/* Lead Pipeline Funnel */}
                      <div className="rounded-2xl border border-hairline bg-white p-6 shadow-soft">
                        <div className="flex items-center justify-between">
                          <h2 className="font-serif text-2xl font-bold text-ink">Lead Pipeline Funnel</h2>
                          <button
                            type="button"
                            onClick={() => setTab('leads')}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                          >
                            Manage Pipeline <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="mt-5 space-y-4">
                          {[
                            { label: 'New Inquiries', count: newCount, bar: 'bg-brass-500' },
                            { label: 'Contacted / Site Visit', count: contactedCount, bar: 'bg-brand-500' },
                            { label: 'Closed Deals', count: closedCount, bar: 'bg-emerald-600' },
                          ].map((stage) => {
                            const pct = leads.length > 0 ? Math.round((stage.count / leads.length) * 100) : 0;
                            return (
                              <div key={stage.label}>
                                <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                                  <span className="text-ink">{stage.label}</span>
                                  <span className="font-mono text-muted tabular">
                                    {stage.count} ({pct}%)
                                  </span>
                                </div>
                                <div className="h-2.5 overflow-hidden rounded-full bg-stonebg">
                                  <div className={`h-full rounded-full ${stage.bar}`} style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Nagpur Locality Breakdown */}
                      <div className="rounded-2xl border border-hairline bg-white p-6 shadow-soft">
                        <div className="flex items-center justify-between">
                          <h2 className="font-serif text-2xl font-bold text-ink">Nagpur Locality Mix</h2>
                          <button
                            type="button"
                            onClick={() => setTab('properties')}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                          >
                            Edit Inventory <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {localityStats.length === 0 ? (
                          <p className="mt-6 text-sm text-muted">No inventory added yet.</p>
                        ) : (
                          <div className="mt-4 divide-y divide-hairline">
                            {localityStats.map((item) => (
                              <div key={item.name} className="flex items-center justify-between py-2.5 text-sm">
                                <span className="flex items-center gap-2 font-medium text-ink">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" /> {item.name}
                                </span>
                                <span className="rounded-full bg-stonebg px-2.5 py-0.5 font-mono text-xs font-semibold text-ink tabular">
                                  {item.count} {item.count === 1 ? 'listing' : 'listings'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {tab === 'properties' && (
                  <AdminProperties
                    properties={properties}
                    demoMode={demoMode}
                    onRefresh={refreshData}
                    onNotify={onNotify}
                  />
                )}

                {tab === 'leads' && (
                  <AdminLeads
                    leads={leads}
                    properties={properties}
                    demoMode={demoMode}
                    onRefresh={refreshData}
                    onNotify={onNotify}
                  />
                )}

                {tab === 'studio' && (
                  <AdminStudio
                    profile={profile}
                    demoMode={demoMode}
                    onSaved={refreshData}
                    onNotify={onNotify}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset Demo Workspace?"
        description="This restores the default 6 Nagpur properties, sample leads, and initial brand theme in your local browser."
        confirmLabel="Reset Demo"
        onConfirm={handleResetDemo}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
