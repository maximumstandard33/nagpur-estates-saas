import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Home, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { PropertyEditorModal } from '@/components/admin/PropertyEditorModal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { PropertyImage } from '@/components/ui/PropertyImage';
import { useToast } from '@/components/ui/ToastProvider';
import { formatINR, formatPricePerSqft } from '@/lib/format';
import { removeProperty } from '@/services/real-estate-service';
import type { Property } from '@/types/real-estate';

type PropertiesTabProps = {
  properties: Property[];
  demoMode: boolean;
  onRefresh: () => void;
};

export function PropertiesTab({ properties, demoMode, onRefresh }: PropertiesTabProps) {
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [deleting, setDeleting] = useState<Property | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);

  const visible = properties.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.title} ${p.location} ${p.type}`.toLowerCase().includes(q);
  });

  async function confirmRemove() {
    if (!deleting) return;
    setBusyDelete(true);
    const res = await removeProperty(deleting.id, demoMode);
    setBusyDelete(false);
    if (!res.ok) {
      notify({ variant: 'error', title: 'Delete failed', description: res.error });
      return;
    }
    notify({ variant: 'success', title: 'Listing removed', description: deleting.title });
    setDeleting(null);
    onRefresh();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">Inventory Manager</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-ink">Property Listings</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setEditorOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Add Residence
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter inventory by name, area, or type…"
          className="w-full rounded-xl border border-hairline bg-white py-2.5 pl-10 pr-4 text-sm text-ink outline-none focus:border-brand-500"
        />
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-white py-16 text-center">
          <Home className="h-9 w-9 text-muted/50" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-ink">No properties found</h2>
          <p className="mt-1 text-sm text-muted">Publish a listing to showcase it on your Nagpur storefront.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => {
            const perSqft = formatPricePerSqft(p.price, p.area_sqft);
            return (
              <div
                key={p.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-hairline bg-white shadow-soft"
              >
                <div className="relative aspect-[16/10]">
                  <PropertyImage src={p.image_url} alt={p.title} className="h-full w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-ink">
                    {p.type}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    <MapPin className="h-3 w-3" /> {p.location}
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-bold text-ink">{p.title}</h3>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-mono text-lg font-bold text-brand-700 tabular">{formatINR(p.price)}</span>
                    {perSqft && <span className="font-mono text-[11px] text-muted tabular">{perSqft}</span>}
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-hairline pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(p);
                        setEditorOpen(true);
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-stonebg px-3 py-2 text-xs font-semibold text-ink hover:bg-hairline"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                    <Link
                      to={`/properties/${p.id}`}
                      className="rounded-xl border border-hairline p-2 text-muted hover:text-ink"
                      title="Open public page"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleting(p)}
                      className="rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100"
                      title="Delete property"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PropertyEditorModal
        open={editorOpen}
        existing={editing}
        demoMode={demoMode}
        onClose={() => setEditorOpen(false)}
        onSaved={onRefresh}
      />

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete Property Listing?"
        description={`"${deleting?.title}" will be permanently removed from your storefront.`}
        confirmLabel="Delete Listing"
        destructive
        busy={busyDelete}
        onConfirm={confirmRemove}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
