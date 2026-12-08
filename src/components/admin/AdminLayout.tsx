import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Palette,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { ConfirmModal } from '@/components/ui/ConfirmModal';

export type AdminTabKey = 'overview' | 'properties' | 'leads' | 'studio';

type AdminLayoutProps = {
  activeTab: AdminTabKey;
  onTabChange: (tab: AdminTabKey) => void;
  companyName: string;
  userEmail: string | null;
  demoMode: boolean;
  newLeadsCount: number;
  onResetDemo: () => void;
  onSignOut: () => void;
  children: ReactNode;
};

export function AdminLayout({
  activeTab,
  onTabChange,
  companyName,
  userEmail,
  demoMode,
  newLeadsCount,
  onResetDemo,
  onSignOut,
  children,
}: AdminLayoutProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const navItems: Array<{ key: AdminTabKey; label: string; icon: ReactNode; badge?: number }> = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'properties', label: 'Properties', icon: <Home className="h-4 w-4" /> },
    { key: 'leads', label: 'Leads Pipeline', icon: <Users className="h-4 w-4" />, badge: newLeadsCount },
    { key: 'studio', label: 'Brand Studio', icon: <Palette className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-hairline bg-white lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-b-0 lg:border-r">
          <div className="p-4 lg:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <Building2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg font-bold leading-none text-ink">
                    {companyName || 'Broker Studio'}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                    CRM &amp; Storefront
                  </p>
                </div>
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
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onTabChange(item.key)}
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
              onClick={onSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" /> {demoMode ? 'Exit Demo' : 'Sign Out'}
            </button>
          </div>
        </aside>

        {/* Main workspace */}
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
                onClick={onSignOut}
                className="rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600"
              >
                {demoMode ? 'Exit Demo' : 'Sign Out'}
              </button>
            </div>
          </div>

          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
        </div>
      </div>

      <ConfirmModal
        open={confirmReset}
        title="Reset Demo Workspace?"
        description="This restores the default 6 Nagpur properties, sample leads, and initial brand theme in your local browser."
        confirmLabel="Reset Demo"
        onConfirm={() => {
          setConfirmReset(false);
          onResetDemo();
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
