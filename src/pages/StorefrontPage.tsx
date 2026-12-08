import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, Compass, Home, Phone, Sparkles, X } from 'lucide-react';
import { BrochureModal } from '@/components/public/BrochureModal';
import { HeroSection } from '@/components/public/HeroSection';
import { LeadCaptureForm } from '@/components/public/LeadCaptureForm';
import { Navbar } from '@/components/public/Navbar';
import { PropertyCard } from '@/components/public/PropertyCard';
import { PropertyFiltersBar } from '@/components/public/PropertyFiltersBar';
import { ShortlistDrawer } from '@/components/public/ShortlistDrawer';
import { SAMPLE_BROKER_PROFILE } from '@/data/sample-data';
import { useAuth } from '@/context/AuthContext';
import { formatINR } from '@/lib/format';
import { applyTheme, themeGradient } from '@/lib/theme';
import { fetchStorefrontData } from '@/services/real-estate-service';
import {
  NAGPUR_LOCALITY_INSIGHTS,
  type BrokerProfile,
  type BrochureData,
  type Property,
  type PropertyFilters,
  type SortOption,
  type ThemeColor,
} from '@/types/real-estate';

const DEFAULT_FILTERS: PropertyFilters = {
  query: '',
  location: 'All',
  type: 'All',
  maxPrice: null,
  sort: 'newest',
};

export function StorefrontPage() {
  const { demoMode } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [profile, setProfile] = useState<BrokerProfile>(SAMPLE_BROKER_PROFILE);
  const [properties, setProperties] = useState<Property[]>([]);
  const [usingSampleCatalog, setUsingSampleCatalog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inquireProp, setInquireProp] = useState<Property | null>(null);
  const [brochure, setBrochure] = useState<{ data: BrochureData; props: Property[] } | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  const filters: PropertyFilters = useMemo(() => {
    const maxRaw = searchParams.get('maxPrice');
    const sortRaw = searchParams.get('sort') as SortOption | null;
    const validSorts: SortOption[] = ['newest', 'price_asc', 'price_desc', 'area_desc'];
    return {
      query: searchParams.get('q') ?? '',
      location: searchParams.get('location') ?? 'All',
      type: searchParams.get('type') ?? 'All',
      maxPrice: maxRaw && !Number.isNaN(Number(maxRaw)) ? Number(maxRaw) : null,
      sort: sortRaw && validSorts.includes(sortRaw) ? sortRaw : 'newest',
    };
  }, [searchParams]);

  const updateFilters = useCallback(
    (patch: Partial<PropertyFilters>) => {
      const next: PropertyFilters = { ...filters, ...patch };
      const params = new URLSearchParams();
      if (next.query.trim()) params.set('q', next.query.trim());
      if (next.location !== 'All') params.set('location', next.location);
      if (next.type !== 'All') params.set('type', next.type);
      if (next.maxPrice !== null) params.set('maxPrice', String(next.maxPrice));
      if (next.sort !== 'newest') params.set('sort', next.sort);
      setSearchParams(params, { replace: true });
    },
    [filters, setSearchParams],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    const result = await fetchStorefrontData(demoMode);
    setProfile(result.profile);
    setProperties(result.properties);
    setUsingSampleCatalog(result.usingSampleCatalog);
    setLoading(false);
  }, [demoMode]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    applyTheme(profile.theme_color);
  }, [profile.theme_color]);

  const availableLocations = useMemo(() => {
    const unique = Array.from(new Set(properties.map((p) => p.location)));
    return ['All', ...unique];
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (filters.location !== 'All' && p.location !== filters.location) return false;
      if (filters.type !== 'All' && p.type !== filters.type) return false;
      if (filters.maxPrice !== null && p.price > filters.maxPrice) return false;
      if (q) {
        const hay = `${p.title} ${p.location} ${p.type} ${p.description ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (filters.sort) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'area_desc':
        sorted.sort((a, b) => (b.area_sqft ?? 0) - (a.area_sqft ?? 0));
        break;
      default:
        sorted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    return sorted;
  }, [properties, filters]);

  const microMarkets = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of properties) {
      counts.set(p.location, (counts.get(p.location) ?? 0) + 1);
    }
    return Object.entries(NAGPUR_LOCALITY_INSIGHTS)
      .slice(0, 6)
      .map(([name, info]) => ({
        name,
        corridor: info.corridor,
        avgRate: info.avgRate,
        count: counts.get(name) ?? 0,
      }));
  }, [properties]);

  function handleBrochureGenerated(data: BrochureData) {
    const matching = properties.filter((p) => p.location === data.location);
    setBrochure({ data, props: matching.length > 0 ? matching : properties.slice(0, 3) });
  }

  const currentTheme = (profile.theme_color as ThemeColor) ?? 'emerald';
  const heroGradient = themeGradient(currentTheme);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar companyName={profile.company_name} onOpenCompare={() => setCompareOpen(true)} />

      {(demoMode || usingSampleCatalog) && (
        <div className="border-b border-hairline bg-brand-50 px-4 py-2 text-center text-xs font-medium text-brand-800 print:hidden">
          {demoMode ? (
            <span>
              <strong>Demo Sandbox Active:</strong> Changes made in Studio stay in your browser.{' '}
              <Link to="/admin" className="font-bold underline">
                Open Demo Studio →
              </Link>
            </span>
          ) : (
            <span>
              Showcasing curated Nagpur sample residences.{' '}
              <Link to="/login" className="font-bold underline">
                Sign in to Broker Studio
              </Link>{' '}
              to publish your live listings.
            </span>
          )}
        </div>
      )}

      <HeroSection
        profile={profile}
        properties={properties}
        localityCount={Math.max(0, availableLocations.length - 1)}
        onQuickSearch={(query) => updateFilters({ query })}
      />

      {/* Residences Catalog */}
      <section id="residences" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">Portfolio Index</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-ink sm:text-4xl">Available Nagpur Residences</h2>
          </div>
          <p className="text-sm text-muted">Filter by locality, configuration, or budget—URL stays shareable.</p>
        </div>

        <PropertyFiltersBar
          filters={filters}
          availableLocations={availableLocations}
          resultCount={filteredProperties.length}
          onChange={updateFilters}
          onReset={() => updateFilters(DEFAULT_FILTERS)}
        />

        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="h-96 animate-pulse rounded-2xl border border-hairline bg-white p-4">
                  <div className="h-44 rounded-xl bg-stonebg" />
                  <div className="mt-4 h-4 w-1/3 rounded bg-stonebg" />
                  <div className="mt-3 h-6 w-2/3 rounded bg-stonebg" />
                  <div className="mt-4 h-12 rounded bg-stonebg" />
                </div>
              ))}
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-white py-16 text-center">
              <Home className="h-9 w-9 text-muted/50" />
              <h3 className="mt-3 font-serif text-2xl font-bold text-ink">No matching residences</h3>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Adjust your search keywords, budget ceiling, or locality selection to see more listings.
              </p>
              <button
                type="button"
                onClick={() => updateFilters(DEFAULT_FILTERS)}
                className="mt-5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} onEnquire={setInquireProp} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Nagpur Micro-Markets */}
      <section id="corridors" className="border-y border-hairline bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">
                Nagpur Micro-Market Guide
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-ink">High-Conviction Corridors</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <Compass className="h-4 w-4 text-brand-600" /> Click any neighborhood to filter catalog
            </span>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {microMarkets.map((m) => (
              <button
                key={m.name}
                type="button"
                onClick={() => {
                  updateFilters({ location: m.name });
                  document.getElementById('residences')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group flex items-center justify-between rounded-2xl border border-hairline bg-canvas p-5 text-left transition hover:border-brand-400 hover:bg-white hover:shadow-soft"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">{m.corridor}</p>
                  <h3 className="mt-1 font-serif text-2xl font-bold text-ink group-hover:text-brand-600">{m.name}</h3>
                  <p className="mt-1 font-mono text-xs text-muted tabular">Benchmark: {m.avgRate}</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-white font-mono text-xs font-bold text-ink tabular group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white">
                    {m.count}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural Advisory Pillars */}
      <section id="advisory" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 border-b border-hairline pb-12 md:grid-cols-3">
          {[
            {
              num: '01',
              title: 'RERA & Title Verification',
              detail: 'Every residential unit and NMRDA layout undergoes document verification before storefront publishing.',
            },
            {
              num: '02',
              title: 'Transparent INR Pricing',
              detail: 'Live price-per-sq.ft benchmarks and interactive home loan EMI breakdowns without hidden brokerage layers.',
            },
            {
              num: '03',
              title: 'Instant Client Dossiers',
              detail: 'Generate printable, locality-filtered property brochures with specs and EMI estimates in one click.',
            },
          ].map((item) => (
            <div key={item.num} className="rounded-2xl border border-hairline bg-white p-6">
              <span className="font-mono text-xs font-semibold tracking-widest text-brass-500">{item.num}</span>
              <h3 className="mt-2 font-serif text-2xl font-bold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Lead Capture + Instant Brochure */}
      <section id="dossier" className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-hairline bg-white shadow-card">
          <div className="grid md:grid-cols-5">
            <div className={`flex flex-col justify-between bg-gradient-to-br ${heroGradient} p-8 text-white md:col-span-2`}>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brass-300">Private Advisory</p>
                <h2 className="mt-2 font-serif text-3xl font-bold leading-tight">
                  Receive Your Curated Nagpur Portfolio
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  Select your preferred neighborhood to unlock a custom printable brochure and arrange a direct site visit.
                </p>
              </div>

              <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-white/85">
                {profile.phone_number && (
                  <a href={`tel:${profile.phone_number}`} className="flex items-center gap-2 font-semibold text-white">
                    <Phone className="h-4 w-4 text-brass-300" /> {profile.phone_number}
                  </a>
                )}
                <p className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brass-300" /> Instant printable &amp; downloadable brochure
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 md:col-span-3">
              <LeadCaptureForm
                profile={profile}
                presetProperty={null}
                onBrochureGenerated={handleBrochureGenerated}
              />
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-hairline bg-white py-8 print:hidden">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 lg:px-8 sm:text-left">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="font-serif text-lg font-bold text-ink">{profile.company_name}</span>
          </div>
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} {profile.company_name} · Nagpur, Maharashtra.
          </p>
        </div>
      </footer>

      {inquireProp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setInquireProp(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl border border-hairline bg-white p-6 shadow-lift animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3 border-b border-hairline pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">
                  Property Inquiry
                </p>
                <h3 className="mt-0.5 font-serif text-2xl font-bold text-ink">{inquireProp.title}</h3>
                <p className="text-xs font-medium text-muted">
                  {inquireProp.location} · {formatINR(inquireProp.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInquireProp(null)}
                className="rounded-lg p-1.5 text-muted hover:bg-stonebg hover:text-ink"
                aria-label="Close inquiry modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <LeadCaptureForm
              profile={profile}
              presetProperty={inquireProp}
              compact
              onSubmitted={() => setInquireProp(null)}
              onBrochureGenerated={handleBrochureGenerated}
            />
          </div>
        </div>
      )}

      {brochure && (
        <BrochureModal
          data={brochure.data}
          properties={brochure.props}
          profile={profile}
          theme={currentTheme}
          onClose={() => setBrochure(null)}
        />
      )}

      <ShortlistDrawer properties={properties} open={compareOpen} onOpenChange={setCompareOpen} />
    </div>
  );
}
