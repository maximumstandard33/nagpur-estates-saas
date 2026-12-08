import { Link } from 'react-router-dom';
import { ArrowUpRight, Bath, Bed, Bookmark, MapPin, Maximize2 } from 'lucide-react';
import { PropertyImage } from '@/components/ui/PropertyImage';
import { useToast } from '@/components/ui/ToastProvider';
import { useShortlist } from '@/context/ShortlistContext';
import { formatINR, formatPricePerSqft } from '@/lib/format';
import type { Property } from '@/types/real-estate';

type PropertyCardProps = {
  property: Property;
  onEnquire: (property: Property) => void;
};

export function PropertyCard({ property, onEnquire }: PropertyCardProps) {
  const { has, toggle } = useShortlist();
  const { notify } = useToast();
  const saved = has(property.id);
  const perSqft = formatPricePerSqft(property.price, property.area_sqft);

  function handleShortlist() {
    const res = toggle(property.id);
    if (res.limitReached) {
      notify({
        variant: 'info',
        title: 'Compare list is full (max 3)',
        description: 'Remove one residence from Compare before adding another.',
      });
      return;
    }
    notify({
      variant: 'success',
      title: res.added ? 'Added to Compare' : 'Removed from Compare',
      description: property.title,
    });
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft transition duration-300 hover:-translate-y-0.5 hover:shadow-card">
      <div className="relative aspect-[16/10] overflow-hidden bg-stonebg">
        <Link to={`/properties/${property.id}`} className="block h-full w-full">
          <PropertyImage
            src={property.image_url}
            alt={property.title}
            badgeText={property.type}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold tracking-wide text-ink shadow-soft backdrop-blur">
          {property.type}
        </span>

        <button
          type="button"
          onClick={handleShortlist}
          aria-label={saved ? `Remove ${property.title} from shortlist` : `Shortlist ${property.title}`}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${
            saved
              ? 'bg-brand-600 text-white shadow-soft'
              : 'bg-white/90 text-ink hover:bg-white'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-white' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">
          <MapPin className="h-3 w-3" /> {property.location}, Nagpur
        </p>

        <Link to={`/properties/${property.id}`} className="mt-1.5 block">
          <h3 className="font-serif text-2xl font-bold leading-snug text-ink transition group-hover:text-brand-600">
            {property.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-muted">
          {property.description ?? 'Architect-curated property in a high-connectivity Nagpur corridor.'}
        </p>

        <div className="mt-4 flex items-baseline justify-between gap-2">
          <p className="font-mono text-2xl font-semibold text-brand-700 tabular">
            {formatINR(property.price)}
          </p>
          {perSqft && <span className="font-mono text-xs text-muted tabular">{perSqft}</span>}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-hairline pt-3.5 text-xs font-medium text-muted">
          {property.bedrooms != null && (
            <span className="inline-flex items-center gap-1.5">
              <Bed className="h-3.5 w-3.5 text-brand-600" /> {property.bedrooms} Beds
            </span>
          )}
          {property.bathrooms != null && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-3.5 w-3.5 text-brand-600" /> {property.bathrooms} Baths
            </span>
          )}
          {property.area_sqft != null && (
            <span className="inline-flex items-center gap-1.5 font-mono tabular">
              <Maximize2 className="h-3.5 w-3.5 text-brand-600" /> {property.area_sqft.toLocaleString('en-IN')} sq.ft
            </span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <Link
            to={`/properties/${property.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-canvas px-3 py-2.5 text-xs font-semibold text-ink transition hover:border-brand-300 hover:bg-stonebg"
          >
            Details <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => onEnquire(property)}
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700 active:scale-[0.98]"
          >
            Enquire Now
          </button>
        </div>
      </div>
    </article>
  );
}
