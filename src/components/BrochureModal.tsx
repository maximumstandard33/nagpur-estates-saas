import { Building2, Download, FileText, MapPin, Phone, Printer, X } from 'lucide-react';
import { PropertyImage } from '@/components/PropertyImage';
import { buildBrochureHtml } from '@/lib/brochure';
import { calculateEmi, formatDate, formatINR, formatINRFull, formatPricePerSqft } from '@/lib/helpers';
import { themeGradient } from '@/lib/theme';
import type { BrokerProfile, BrochureData, Property, ThemeColor } from '@/types';

interface BrochureModalProps {
  data: BrochureData;
  properties: Property[];
  profile: BrokerProfile | null;
  theme: ThemeColor;
  onClose: () => void;
}

// Modal showing printable brochure preview + 1-click styled HTML file download
export function BrochureModal({ data, properties, profile, theme, onClose }: BrochureModalProps) {
  const companyName = profile?.company_name ?? 'Nagpur Prime Realtors';
  const phone = profile?.phone_number ?? '';
  const tagline = profile?.tagline ?? 'Curated properties across Nagpur';
  const heroGradient = themeGradient(theme);

  function handleDownload() {
    const html = buildBrochureHtml({
      data,
      properties,
      profile,
      theme,
      origin: typeof window !== 'undefined' ? window.location.origin : '',
    });

    // Create a temporary Blob link in the browser to download the HTML file
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeName = data.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'Client';
    link.download = `Nagpur-Property-Dossier-${safeName}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="brochure-printable fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/70 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div className="my-8 w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-hairline bg-white px-4 py-3 shadow-lift print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-600" />
            <span className="text-sm font-bold text-ink">Personalized Property Dossier</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-ink/85"
            >
              <Download className="h-3.5 w-3.5" /> Download HTML
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-stonebg p-2 text-muted hover:text-ink"
              aria-label="Close brochure"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-hairline bg-white shadow-lift print:rounded-none print:border-0 print:shadow-none">
          <div className={`bg-gradient-to-br ${heroGradient} px-8 py-9 text-white`}>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brass-300">
              Curated Property Dossier · Nagpur
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold">{companyName}</h2>
            <p className="mt-1 max-w-xl text-sm text-white/80">{tagline}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-white/90">
              {phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-brass-300" /> {phone}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brass-300" /> {data.location}, Nagpur
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-hairline border-l-4 border-l-brand-600 bg-brand-50/70 p-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">Prepared For</p>
                <p className="mt-0.5 font-serif text-2xl font-bold text-ink">{data.name}</p>
                <p className="text-xs text-muted">
                  {data.phone}
                  {data.email ? ` · ${data.email}` : ''}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs font-semibold text-brand-700">Focus Area: {data.location}</p>
                <p className="text-[11px] text-muted">{formatDate(new Date().toISOString())}</p>
              </div>
            </div>

            <h3 className="font-serif text-2xl font-bold text-ink">
              {properties.length > 0
                ? `Matching Residences in ${data.location}`
                : `No Active Listings in ${data.location}`}
            </h3>

            {properties.length > 0 ? (
              <div className="mt-4 space-y-3">
                {properties.map((p) => {
                  const perSqft = formatPricePerSqft(p.price, p.area_sqft);
                  const emi = calculateEmi(p.price, 20, 8.65, 20);
                  const specs: string[] = [];
                  if (p.bedrooms != null) specs.push(`${p.bedrooms} Beds`);
                  if (p.bathrooms != null) specs.push(`${p.bathrooms} Baths`);
                  if (p.area_sqft != null) specs.push(`${p.area_sqft.toLocaleString('en-IN')} sq.ft`);

                  return (
                    <div
                      key={p.id}
                      className="grid overflow-hidden rounded-xl border border-hairline sm:grid-cols-[160px_1fr]"
                    >
                      <div className="h-36 sm:h-full">
                        <PropertyImage src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
                              {p.location} · {p.type}
                            </p>
                            <h4 className="font-serif text-xl font-bold text-ink">{p.title}</h4>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-lg font-bold text-brand-700 tabular">{formatINR(p.price)}</p>
                            <p className="font-mono text-[11px] text-muted tabular">
                              {formatINRFull(p.price)}
                              {perSqft ? ` · ${perSqft}` : ''}
                            </p>
                          </div>
                        </div>
                        {p.description && <p className="mt-2 text-xs leading-relaxed text-muted">{p.description}</p>}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-2 text-[11px] text-muted">
                          <span>{specs.length > 0 ? specs.join(' · ') : 'Ready for walkthrough'}</span>
                          <span className="font-mono font-semibold text-ink tabular">
                            Est. EMI ~ {formatINR(emi.monthlyEmi)}/mo
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-hairline bg-canvas p-8 text-center text-sm text-muted">
                No listings currently published for {data.location}. Contact {companyName} for off-market inventory.
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-canvas px-8 py-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
              <Building2 className="h-3.5 w-3.5 text-brand-600" /> {companyName}
            </span>
            <span>Indicative EMI assumes 20% down payment, 8.65% p.a. over 20 years.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
