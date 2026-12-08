import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Search, ShieldCheck } from 'lucide-react';
import { PropertyImage } from '@/components/ui/PropertyImage';
import { formatINR, formatPricePerSqft } from '@/lib/format';
import type { BrokerProfile, Property } from '@/types/real-estate';

type HeroSectionProps = {
  profile: BrokerProfile;
  properties: Property[];
  localityCount: number;
  onQuickSearch: (query: string) => void;
};

export function HeroSection({ profile, properties, localityCount, onQuickSearch }: HeroSectionProps) {
  const [draftQuery, setDraftQuery] = useState('');
  const spotlight = properties[0] ?? null;

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    onQuickSearch(draftQuery.trim());
    document.getElementById('residences')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section className="border-b border-hairline bg-canvas">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-16">
        {/* Left editorial column */}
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

          {/* Integrated hero search bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-7 flex flex-col gap-2 rounded-2xl border border-hairline bg-white p-2 shadow-card sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={draftQuery}
                onChange={(e) => setDraftQuery(e.target.value)}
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

          {/* Direct actions + stats strip */}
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

        {/* Right architectural spotlight frame */}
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
                <h2 className="mt-1 font-serif text-2xl font-bold leading-snug text-white">
                  {spotlight.title}
                </h2>
                <div className="mt-3 flex items-end justify-between gap-4 border-t border-white/20 pt-3">
                  <div>
                    <p className="font-mono text-xl font-semibold text-white tabular">
                      {formatINR(spotlight.price)}
                    </p>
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
  );
}
