import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Trash2, X } from 'lucide-react';
import { PropertyImage } from '@/components/PropertyImage';
import { calculateEmi, formatINR, formatPricePerSqft } from '@/lib/helpers';
import type { Property } from '@/types';

interface CompareModalProps {
  properties: Property[];
  shortlistIds: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

// Floating shortlist bar + side-by-side comparison modal for up to 3 properties
export function CompareModal({
  properties,
  shortlistIds,
  open,
  onOpenChange,
  onRemove,
  onClear,
}: CompareModalProps) {
  const shortlisted = properties.filter((p) => shortlistIds.includes(p.id));

  if (shortlisted.length === 0) return null;

  return (
    <>
      {!open && (
        <div className="fixed bottom-5 left-5 z-40 print:hidden">
          <button
            type="button"
            onClick={() => onOpenChange(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink px-4 py-2.5 text-xs font-semibold text-white shadow-lift transition hover:bg-brand-700"
          >
            <Bookmark className="h-3.5 w-3.5 fill-brass-300 text-brass-300" />
            <span>Compare ({shortlisted.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm animate-fade-in print:hidden"
          onClick={() => onOpenChange(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-hairline bg-white p-6 shadow-lift animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">
                  Side-by-Side Comparison
                </p>
                <h2 className="font-serif text-2xl font-bold text-ink">Shortlisted Nagpur Properties</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    onOpenChange(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-hairline px-3 py-1.5 text-xs font-semibold text-muted hover:bg-stonebg hover:text-ink"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Clear All
                </button>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="rounded-xl bg-stonebg p-2 text-muted hover:text-ink"
                  aria-label="Close comparison"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {shortlisted.map((p) => {
                const perSqft = formatPricePerSqft(p.price, p.area_sqft);
                const emi = calculateEmi(p.price, 20, 8.65, 20);

                return (
                  <div key={p.id} className="flex flex-col overflow-hidden rounded-xl border border-hairline bg-canvas">
                    <div className="relative h-36">
                      <PropertyImage src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => onRemove(p.id)}
                        className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-ink shadow-soft hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${p.title}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-700">
                        {p.location} · {p.type}
                      </p>
                      <h3 className="mt-0.5 font-serif text-xl font-bold text-ink">{p.title}</h3>
                      <dl className="mt-3 space-y-2 border-t border-hairline pt-3 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-muted">Asking Price</dt>
                          <dd className="font-mono font-bold text-brand-700 tabular">{formatINR(p.price)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted">Rate / sq.ft</dt>
                          <dd className="font-mono text-ink tabular">{perSqft ?? '—'}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted">Carpet Area</dt>
                          <dd className="font-mono text-ink tabular">
                            {p.area_sqft ? `${p.area_sqft.toLocaleString('en-IN')} sq.ft` : '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted">Bed / Bath</dt>
                          <dd className="text-ink">
                            {p.bedrooms ?? '—'} / {p.bathrooms ?? '—'}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted">Est. EMI (20y)</dt>
                          <dd className="font-mono font-semibold text-ink tabular">{formatINR(emi.monthlyEmi)}/mo</dd>
                        </div>
                      </dl>
                      <Link
                        to={`/properties/${p.id}`}
                        onClick={() => onOpenChange(false)}
                        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
                      >
                        Inspect Full Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
