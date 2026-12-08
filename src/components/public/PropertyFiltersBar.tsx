import { MapPin, RotateCcw, Search } from 'lucide-react';
import { BUDGET_PRESETS, PROPERTY_TYPES, type PropertyFilters, type SortOption } from '@/types/real-estate';

type PropertyFiltersBarProps = {
  filters: PropertyFilters;
  availableLocations: string[];
  resultCount: number;
  onChange: (next: Partial<PropertyFilters>) => void;
  onReset: () => void;
};

export function PropertyFiltersBar({
  filters,
  availableLocations,
  resultCount,
  onChange,
  onReset,
}: PropertyFiltersBarProps) {
  const hasActiveFilter =
    filters.query.trim() !== '' ||
    filters.location !== 'All' ||
    filters.type !== 'All' ||
    filters.maxPrice !== null ||
    filters.sort !== 'newest';

  return (
    <div className="space-y-4 rounded-2xl border border-hairline bg-white p-4 shadow-soft sm:p-5">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Filter by project name, neighborhood, amenity…"
            aria-label="Search properties"
            className="w-full rounded-xl border border-hairline bg-canvas py-2.5 pl-10 pr-3 text-sm text-ink placeholder:text-muted/70 focus:border-brand-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <select
            value={filters.type}
            onChange={(e) => onChange({ type: e.target.value })}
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
            value={filters.maxPrice === null ? '' : String(filters.maxPrice)}
            onChange={(e) => onChange({ maxPrice: e.target.value ? Number(e.target.value) : null })}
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
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as SortOption })}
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

      {/* Location pills + count */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {availableLocations.map((loc) => {
            const active = filters.location === loc;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => onChange({ location: loc })}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-brand-600 text-white shadow-soft'
                    : 'bg-stonebg text-ink hover:bg-hairline'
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
            {resultCount} {resultCount === 1 ? 'residence' : 'residences'}
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
