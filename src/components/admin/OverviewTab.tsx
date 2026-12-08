import { ArrowRight, CheckCircle2, Home, IndianRupee, Sparkles, TrendingUp, Users } from 'lucide-react';
import type { AdminTabKey } from '@/components/admin/AdminLayout';
import { formatINR } from '@/lib/format';
import type { Lead, Property } from '@/types/real-estate';

type OverviewTabProps = {
  properties: Property[];
  leads: Lead[];
  demoMode: boolean;
  seeding: boolean;
  onSeedSampleData: () => void;
  onNavigateTab: (tab: AdminTabKey) => void;
};

export function OverviewTab({
  properties,
  leads,
  demoMode,
  seeding,
  onSeedSampleData,
  onNavigateTab,
}: OverviewTabProps) {
  const portfolioValue = properties.reduce((acc, p) => acc + (p.price || 0), 0);
  const newCount = leads.filter((l) => l.status === 'new').length;
  const contactedCount = leads.filter((l) => l.status === 'contacted').length;
  const closedCount = leads.filter((l) => l.status === 'closed').length;
  const conversionRate = leads.length > 0 ? Math.round((closedCount / leads.length) * 100) : 0;

  const localityBreakdown = Array.from(
    properties.reduce((map, p) => {
      map.set(p.location, (map.get(p.location) ?? 0) + 1);
      return map;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  return (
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
            onClick={onSeedSampleData}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {seeding ? 'Seeding…' : 'Seed 6 Nagpur Listings'}
          </button>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard icon={<Home className="h-4 w-4" />} label="Active Listings" value={String(properties.length)} />
        <KpiCard icon={<IndianRupee className="h-4 w-4" />} label="Portfolio Value" value={formatINR(portfolioValue)} />
        <KpiCard
          icon={<Users className="h-4 w-4" />}
          label="Total Inquiries"
          value={String(leads.length)}
          sub={`${newCount} awaiting call`}
        />
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Deal Conversion"
          value={`${conversionRate}%`}
          sub={`${closedCount} closed deals`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pipeline health */}
        <div className="rounded-2xl border border-hairline bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-ink">Lead Pipeline Funnel</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('leads')}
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

        {/* Locality coverage */}
        <div className="rounded-2xl border border-hairline bg-white p-6 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold text-ink">Nagpur Locality Mix</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('properties')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              Edit Inventory <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {localityBreakdown.length === 0 ? (
            <p className="mt-6 text-sm text-muted">No inventory added yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-hairline">
              {localityBreakdown.map(([loc, count]) => (
                <div key={loc} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="flex items-center gap-2 font-medium text-ink">
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" /> {loc}
                  </span>
                  <span className="rounded-full bg-stonebg px-2.5 py-0.5 font-mono text-xs font-semibold text-ink tabular">
                    {count} {count === 1 ? 'listing' : 'listings'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">{icon}</span>
      </div>
      <p className="mt-3 font-mono text-2xl font-bold text-ink tabular">{value}</p>
      {sub && <p className="mt-1 text-[11px] font-medium text-muted">{sub}</p>}
    </div>
  );
}
