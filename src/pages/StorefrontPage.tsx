import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, Compass, Home, MapPin, Phone, RotateCcw, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { BrochureModal } from '@/components/BrochureModal';
import { CompareModal } from '@/components/CompareModal';
import { LeadForm } from '@/components/LeadForm';
import { Navbar } from '@/components/Navbar';
import { PropertyCard } from '@/components/PropertyCard';
import { PropertyImage } from '@/components/PropertyImage';
import { SAMPLE_BROKER_PROFILE } from '@/data/sampleData';
import { getStorefrontData } from '@/lib/api';
import { formatINR, formatPricePerSqft } from '@/lib/helpers';
import { applyTheme, themeGradient } from '@/lib/theme';
import {
  BUDGET_PRESETS,
  NAGPUR_LOCALITY_INSIGHTS,
  PROPERTY_TYPES,
  type BrokerProfile,
  type BrochureData,
  type Property,
  type SortOption,
  type ThemeColor,
  type ToastMessage,
} from '@/types';

interface StorefrontPageProps {
  demoMode: boolean;
  isAuthorized: boolean;
  shortlistIds: string[];
  onToggleShortlist: (property: Property) => void;
  onRemoveShortlist: (id: string) => void;
  onClearShortlist: () => void;
  onNotify: (msg: ToastMessage) => void;
}

// Public storefront page (/) with URL-synced search/filters, micro-markets, and brochure capture
export function StorefrontPage({
  demoMode,
  isAuthorized,
  shortlistIds,
  onToggleShortlist,
  onRemoveShortlist,
  onClearShortlist,
  onNotify,
}: StorefrontPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [profile, setProfile] = useState<BrokerProfile>(SAMPLE_BROKER_PROFILE);
  const [properties, setProperties] = useState<Property[]>([]);
  const [usingSampleCatalog, setUsingSampleCatalog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [heroSearchInput, setHeroSearchInput] = useState('');
  const [inquireProp, setInquireProp] = useState<Property | null>(null);
  const [brochure, setBrochure] = useState<{ data: BrochureData; props: Property[] } | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  // Read filter values directly from URL query parameters (?q=...&location=...&type=...)
  const query = searchParams.get('q') ?? '';
  const selectedLocation = searchParams.get('location') ?? 'All';
  const selectedType = searchParams.get('type') ?? 'All';
  const maxPriceParam = searchParams.get('maxPrice');
  const maxPrice = maxPriceParam && !Number.isNaN(Number(maxPriceParam)) ? Number(maxPriceParam) : null;
  const sortParam = searchParams.get('sort') ?? 'newest';
  const selectedSort: SortOption =
    sortParam === 'price_asc' || sortParam === 'price_desc' || sortParam === 'area_desc' ? sortParam : 'newest';

  // Fetch broker profile and properties whenever demoMode changes
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const result = await getStorefrontData(demoMode);
      if (!active) return;
      setProfile(result.profile);
      setProperties(result.properties);
      setUsingSampleCatalog(result.usingSampleCatalog);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [demoMode]);

  // Apply the broker's selected palette CSS class on <html>
  useEffect(() => {
    applyTheme(profile.theme_color);
  }, [profile.theme_color]);

  // Helper to update one or more filter query params in the browser URL
  function updateUrlFilters(next: {
    q?: string;
    location?: string;
    type?: string;
    maxPrice?: number | null;
    sort?: SortOption;
  }) {
    const qVal = next.q !== undefined ? next.q : query;
    const locVal = next.location !== undefined ? next.location : selectedLocation;
    const typeVal = next.type !== undefined ? next.type : selectedType;
    const priceVal = next.maxPrice !== undefined ? next.maxPrice : maxPrice;
    const sortVal = next.sort !== undefined ? next.sort : selectedSort;

    const params = new URLSearchParams();
    if (qVal.trim()) params.set('q', qVal.trim());
    if (locVal !== 'All') params.set('location', locVal);
    if (typeVal !== 'All') params.set('type', typeVal);
    if (priceVal !== null) params.set('maxPrice', String(priceVal));
    if (sortVal !== 'newest') params.set('sort', sortVal);
    setSearchParams(params, { replace: true });
  }

  function resetAllFilters() {
    setHeroSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  }

  // Collect unique localities present in current properties
  const availableLocations: string[] = ['All'];
  for (const prop of properties) {
    if (!availableLocations.includes(prop.location)) {
      availableLocations.push(prop.location);
    }
  }

  // Filter and sort listings using plain array methods
  const searchLower = query.trim().toLowerCase();
  const filteredProperties = properties
    .filter((p) => {
      if (selectedLocation !== 'All' && p.location !== selectedLocation) return false;
      if (selectedType !== 'All' && p.type !== selectedType) return false;
      if (maxPrice !== null && p.price > maxPrice) return false;
      if (searchLower) {
        const searchable = `${p.title} ${p.location} ${p.type} ${p.description ?? ''}`.toLowerCase();
        if (!searchable.includes(searchLower)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (selectedSort === 'price_asc') return a.price - b.price;
      if (selectedSort === 'price_desc') return b.price - a.price;
      if (selectedSort === 'area_desc') return (b.area_sqft ?? 0) - (a.area_sqft ?? 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  // Top 6 Nagpur micro-market cards with live listing counts
  const microMarkets = NAGPUR_LOCALITY_INSIGHTS.slice(0, 6).map((info) => {
    const count = properties.filter((p) => p.location === info.name).length;
    return {
      name: info.name,
      corridor: info.corridor,
      avgRate: info.avgRate,
      count,
    };
  });

  const hasActiveFilter =
    query.trim() !== '' ||
    selectedLocation !== 'All' ||
    selectedType !== 'All' ||
    maxPrice !== null ||
    selectedSort !== 'newest';

  const spotlight = properties[0] ?? null;
  const localityCount = Math.max(0, availableLocations.length - 1);
  const currentTheme = (profile.theme_color as ThemeColor) ?? 'emerald';
  const heroGradient = themeGradient(currentTheme);

  function handleHeroSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateUrlFilters({ q: heroSearchInput.trim() });
    document.getElementById('residences')?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleBrochureGenerated(data: BrochureData) {
    const matching = properties.filter((p) => p.location === data.location);
    setBrochure({ data, props: matching.length > 0 ? matching : properties.slice(0, 3) });
  }

  // Pick grid content cleanly (loading vs empty vs property cards)
  let catalogContent = null;
  if (loading) {
    catalogContent = (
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
    );
  } else if (filteredProperties.length === 0) {
    catalogContent = (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-white py-16 text-center">
        <Home className="h-9 w-9 text-muted/50" />
        <h3 className="mt-3 font-serif text-2xl font-bold text-ink">No matching residences</h3>
        <p className="mt-1 max-w-sm text-sm text-muted">
          Adjust your search keywords, budget ceiling, or locality selection to see more listings.
        </p>
        <button
          type="button"
          onClick={resetAllFilters}
          className="mt-5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          Reset All Filters
        </button>
      </div>
    );
  } else {
    catalogContent = (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredProperties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            isSaved={shortlistIds.includes(property.id)}
            onToggleSave={onToggleShortlist}
            onEnquire={setInquireProp}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        companyName={profile.company_name}
        compareCount={shortlistIds.length}
        isAuthorized={isAuthorized}
        demoMode={demoMode}
        onOpenCompare={() => setCompareOpen(true)}
      />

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

      {/* Hero Section */}
      <section className="border-b border-hairline bg-canvas">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700 shadow-soft">
              <ShieldCheck className="h-3.5 w-3.5 text-brass-500" />
              <span>MahaRERA Compliant · Nagpur Portfolio</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
              Architectural homes &amp; high-growth plots curated by{' '}
              <span className="italic text-brand-600">{profile.company_name}</span>.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {profile.tagline ||
                'Direct-from-owner and RERA-verified residences across Civil Lines, Dharampeth, Wardha Road, and MIHAN.'}
            </p>

            <form
              onSubmit={handleHeroSearchSubmit}
              className="mt-7 flex flex-col gap-2 rounded-2xl border border-hairline bg-white p-2 shadow-card sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={heroSearchInput}
                  onChange={(e) => setHeroSearchInput(e.target.value)}
                  placeholder="Search Civil Lines, 3BHK, MIHAN villa, metro…"
                  className="w-full rounded-xl bg-transparent py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-muted/70 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 active:scale-[0.98]"
              >
                Explore Listings <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-hairline pt-6">
              <div>
                <p className="font-mono text-2xl font-semibold text-ink tabular">{properties.length}</p>
                <p className="text-xs font-medium text-muted">Verified Listings</p>
              </div>
              <div className="h-8 w-px bg-hairline" />
              <div>
                <p className="font-mono text-2xl font-semibold text-ink tabular">{localityCount}</p>
                <p className="text-xs font-medium text-muted">Nagpur Micro-Markets</p>
              </div>
              <div className="h-8 w-px bg-hairline" />
              {profile.phone_number && (
                <a
                  href={`tel:${profile.phone_number}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-hairline bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand-300 hover:bg-stonebg"
                >
                  <Phone className="h-3.5 w-3.5 text-brand-600" />
                  <span>Direct Desk: {profile.phone_number}</span>
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 animate-fade-in">
            {spotlight ? (
              <Link
                to={`/properties/${spotlight.id}`}
                className="group relative block overflow-hidden rounded-2xl border border-hairline bg-brand-900 shadow-lift"
              >
                <div className="aspect-[4/4.3] w-full overflow-hidden">
                  <PropertyImage
                    src={spotlight.image_url}
                    alt={spotlight.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute left-4 top-4 flex items-center gap-2">
                  <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink">
                    Featured Residence
                  </span>
                  <span className="rounded-full bg-brand-600 px-3 py-1 text-[11px] font-semibold text-white">
                    {spotlight.type}
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brass-300">
                    <MapPin className="h-3.5 w-3.5" /> {spotlight.location}, Nagpur
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-bold leading-snug text-white">{spotlight.title}</h2>
                  <div className="mt-3 flex items-end justify-between gap-4 border-t border-white/20 pt-3">
                    <div>
                      <p className="font-mono text-xl font-semibold text-white tabular">{formatINR(spotlight.price)}</p>
                      {formatPricePerSqft(spotlight.price, spotlight.area_sqft) && (
                        <p className="text-[11px] text-white/75 tabular">
                          {formatPricePerSqft(spotlight.price, spotlight.area_sqft)}
                        </p>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brass-300 transition group-hover:translate-x-1">
                      Inspect Residence <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="flex aspect-[4/4.2] flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-stonebg p-8 text-center">
                <p className="font-serif text-2xl font-bold text-ink">Nagpur Curated Index</p>
                <p className="mt-2 text-sm text-muted">Add your first property in Broker Studio to spotlight it here.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Residences Catalog & URL-Synced Filters */}
      <section id="residences" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">Portfolio Index</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-ink sm:text-4xl">Available Nagpur Residences</h2>
          </div>
          <p className="text-sm text-muted">Filter by locality, configuration, or budget—URL stays shareable.</p>
        </div>

        <div className="space-y-4 rounded-2xl border border-hairline bg-white p-4 shadow-soft sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => updateUrlFilters({ q: e.target.value })}
                placeholder="Filter by project name, neighborhood, amenity…"
                aria-label="Search properties"
                className="w-full rounded-xl border border-hairline bg-canvas py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedType}
                onChange={(e) => updateUrlFilters({ type: e.target.value })}
                aria-label="Property configuration"
                className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none"
              >
                <option value="All">All Types</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={maxPrice === null ? '' : String(maxPrice)}
                onChange={(e) => updateUrlFilters({ maxPrice: e.target.value ? Number(e.target.value) : null })}
                aria-label="Maximum budget"
                className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none"
              >
                {BUDGET_PRESETS.map((b) => (
                  <option key={b.label} value={b.value === null ? '' : String(b.value)}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedSort}
                onChange={(e) => updateUrlFilters({ sort: e.target.value as SortOption })}
                aria-label="Sort properties"
                className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Largest Area</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {availableLocations.map((loc) => {
                const active = selectedLocation === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => updateUrlFilters({ location: loc })}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active ? 'bg-brand-600 text-white shadow-soft' : 'bg-stonebg text-ink hover:bg-hairline'
                    }`}
                  >
                    {loc !== 'All' && <MapPin className="h-3 w-3" />}
                    {loc}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-medium text-muted tabular">
                {filteredProperties.length} {filteredProperties.length === 1 ? 'residence' : 'residences'}
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8">{catalogContent}</div>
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
                  updateUrlFilters({ location: m.name });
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
              <LeadForm
                profile={profile}
                presetProperty={null}
                demoMode={demoMode}
                onNotify={onNotify}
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

      {/* Property Inquiry Modal */}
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
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">Property Inquiry</p>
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

            <LeadForm
              profile={profile}
              presetProperty={inquireProp}
              demoMode={demoMode}
              compact
              onNotify={onNotify}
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

      <CompareModal
        properties={properties}
        shortlistIds={shortlistIds}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        onRemove={onRemoveShortlist}
        onClear={onClearShortlist}
      />
    </div>
  );
}
