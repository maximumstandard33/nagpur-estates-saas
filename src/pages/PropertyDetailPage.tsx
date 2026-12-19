import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bath, Bed, Bookmark, Compass, MapPin, Maximize2, Phone, ShieldCheck } from 'lucide-react';
import { BrochureModal } from '@/components/BrochureModal';
import { CompareModal } from '@/components/CompareModal';
import { EmiCalculator } from '@/components/EmiCalculator';
import { LeadForm } from '@/components/LeadForm';
import { Navbar } from '@/components/Navbar';
import { PropertyImage } from '@/components/PropertyImage';
import { SAMPLE_BROKER_PROFILE } from '@/data/sampleData';
import { getPropertyById, getStorefrontData } from '@/lib/api';
import { formatINR, formatINRFull, formatPricePerSqft } from '@/lib/helpers';
import { applyTheme } from '@/lib/theme';
import {
  NAGPUR_LOCALITY_INSIGHTS,
  type BrokerProfile,
  type BrochureData,
  type Property,
  type ThemeColor,
  type ToastMessage,
} from '@/types';

interface PropertyDetailPageProps {
  demoMode: boolean;
  isAuthorized: boolean;
  shortlistIds: string[];
  onToggleShortlist: (property: Property) => void;
  onRemoveShortlist: (id: string) => void;
  onClearShortlist: () => void;
  onNotify: (msg: ToastMessage) => void;
}

// Dedicated page (/properties/:id) showing specs, locality benchmark, EMI planner, and direct inquiry
export function PropertyDetailPage({
  demoMode,
  isAuthorized,
  shortlistIds,
  onToggleShortlist,
  onRemoveShortlist,
  onClearShortlist,
  onNotify,
}: PropertyDetailPageProps) {
  const { id } = useParams<{ id: string }>();

  const [profile, setProfile] = useState<BrokerProfile>(SAMPLE_BROKER_PROFILE);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [brochure, setBrochure] = useState<{ data: BrochureData; props: Property[] } | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const storefront = await getStorefrontData(demoMode);
      const detail = id ? await getPropertyById(id, demoMode) : null;
      if (!active) return;
      setProfile(storefront.profile);
      setAllProperties(storefront.properties);
      setProperty(detail);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [id, demoMode]);

  useEffect(() => {
    applyTheme(profile.theme_color);
  }, [profile.theme_color]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar
          companyName={profile.company_name}
          compareCount={shortlistIds.length}
          isAuthorized={isAuthorized}
          demoMode={demoMode}
          onOpenCompare={() => setCompareOpen(true)}
        />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="h-96 animate-pulse rounded-2xl bg-stonebg" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-canvas">
        <Navbar
          companyName={profile.company_name}
          compareCount={shortlistIds.length}
          isAuthorized={isAuthorized}
          demoMode={demoMode}
          onOpenCompare={() => setCompareOpen(true)}
        />
        <div className="mx-auto max-w-lg px-4 py-24 text-center">
          <h1 className="font-serif text-4xl font-bold text-ink">Residence Not Found</h1>
          <p className="mt-2 text-sm text-muted">This property may have been sold or removed from the active index.</p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Nagpur Portfolio
          </Link>
        </div>
      </div>
    );
  }

  const perSqft = formatPricePerSqft(property.price, property.area_sqft);
  const localityInfo = NAGPUR_LOCALITY_INSIGHTS.find((item) => item.name === property.location);
  const isSaved = shortlistIds.includes(property.id);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar
        companyName={profile.company_name}
        compareCount={shortlistIds.length}
        isAuthorized={isAuthorized}
        demoMode={demoMode}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" /> Back to All Nagpur Residences
          </Link>

          <button
            type="button"
            onClick={() => onToggleShortlist(property)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              isSaved
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-hairline bg-white text-ink hover:bg-stonebg'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-white' : ''}`} />
            {isSaved ? 'Shortlisted' : 'Add to Compare'}
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft">
              <div className="relative aspect-[16/9]">
                <PropertyImage
                  src={property.image_url}
                  alt={property.title}
                  badgeText={property.type}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-ink shadow-soft">
                  {property.type}
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand-700">
                      <MapPin className="h-3.5 w-3.5" /> {property.location}, Nagpur
                    </p>
                    <h1 className="mt-1.5 font-serif text-3xl font-bold text-ink sm:text-4xl">{property.title}</h1>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-mono text-3xl font-bold text-brand-700 tabular">{formatINR(property.price)}</p>
                    <p className="font-mono text-xs text-muted tabular">
                      {formatINRFull(property.price)}
                      {perSqft ? ` · ${perSqft}` : ''}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-hairline bg-canvas p-4 sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Configuration</p>
                    <p className="mt-1 text-sm font-bold text-ink">{property.type}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Bedrooms</p>
                    <p className="mt-1 flex items-center gap-1 text-sm font-bold text-ink">
                      <Bed className="h-3.5 w-3.5 text-brand-600" /> {property.bedrooms ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Bathrooms</p>
                    <p className="mt-1 flex items-center gap-1 text-sm font-bold text-ink">
                      <Bath className="h-3.5 w-3.5 text-brand-600" /> {property.bathrooms ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Area</p>
                    <p className="mt-1 flex items-center gap-1 font-mono text-sm font-bold text-ink tabular">
                      <Maximize2 className="h-3.5 w-3.5 text-brand-600" />
                      {property.area_sqft ? `${property.area_sqft.toLocaleString('en-IN')} sq.ft` : '—'}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <h2 className="font-serif text-2xl font-bold text-ink">Architectural Notes</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {property.description ||
                      'Well-proportioned residence positioned in a prime Nagpur residential corridor with convenient access to metro transit, schools, and daily amenities.'}
                  </p>
                </div>

                {localityInfo && (
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline bg-brand-50/70 p-4">
                    <div className="flex items-center gap-3">
                      <Compass className="h-5 w-5 text-brand-700" />
                      <div>
                        <p className="text-xs font-bold text-ink">
                          {property.location} · {localityInfo.corridor}
                        </p>
                        <p className="text-xs text-muted">Neighborhood benchmark rate: {localityInfo.avgRate}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                      <ShieldCheck className="h-4 w-4" /> Title Screened
                    </span>
                  </div>
                )}
              </div>
            </div>

            <EmiCalculator propertyPrice={property.price} />
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4 rounded-2xl border border-hairline bg-white p-6 shadow-card">
              <div className="border-b border-hairline pb-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">Direct Broker Desk</p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-ink">{profile.company_name}</h2>
                {profile.phone_number && (
                  <a
                    href={`tel:${profile.phone_number}`}
                    className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-brand-700 hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" /> {profile.phone_number}
                  </a>
                )}
              </div>

              <LeadForm
                profile={profile}
                presetProperty={property}
                demoMode={demoMode}
                compact
                onNotify={onNotify}
                onBrochureGenerated={(data) => setBrochure({ data, props: [property] })}
              />
            </div>
          </aside>
        </div>
      </main>

      {brochure && (
        <BrochureModal
          data={brochure.data}
          properties={brochure.props}
          profile={profile}
          theme={(profile.theme_color as ThemeColor) ?? 'emerald'}
          onClose={() => setBrochure(null)}
        />
      )}

      <CompareModal
        properties={allProperties}
        shortlistIds={shortlistIds}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        onRemove={onRemoveShortlist}
        onClear={onClearShortlist}
      />
    </div>
  );
}
