import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Home, ImagePlus, MapPin, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PropertyImage } from '@/components/PropertyImage';
import { deleteProperty, saveProperty, uploadPropertyImage } from '@/lib/api';
import { formatINR, formatPricePerSqft } from '@/lib/helpers';
import { NAGPUR_LOCATIONS, PROPERTY_TYPES, type Property, type PropertyType, type ToastMessage } from '@/types';

const PRESET_PHOTOS = [
  { label: 'Modern Tower', url: '/images/properties/apartment-facade.jpg' },
  { label: 'Luxury Interior', url: '/images/properties/luxury-interior.jpg' },
  { label: 'Villa Courtyard', url: '/images/properties/modern-villa.jpg' },
  { label: 'Green Boulevard', url: '/images/properties/residential-avenue.jpg' },
];

const inputCls =
  'w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100';

interface AdminPropertiesProps {
  properties: Property[];
  demoMode: boolean;
  onRefresh: () => void;
  onNotify: (msg: ToastMessage) => void;
}

// Properties inventory tab: search, add/edit modal with image upload, and delete confirmation
export function AdminProperties({ properties, demoMode, onRefresh, onNotify }: AdminPropertiesProps) {
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<Property | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);

  // Add/Edit modal state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Property | null>(null);
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('Besa');
  const [price, setPrice] = useState('');
  const [type, setType] = useState<PropertyType>('3BHK');
  const [bedrooms, setBedrooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('2');
  const [area, setArea] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/properties/apartment-facade.jpg');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Filter listings based on search box
  const visibleProperties = properties.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const searchableText = `${p.title} ${p.location} ${p.type}`.toLowerCase();
    return searchableText.includes(q);
  });

  function openNewModal() {
    setEditing(null);
    setTitle('');
    setLocation('Besa');
    setPrice('');
    setType('3BHK');
    setBedrooms('3');
    setBathrooms('2');
    setArea('');
    setDescription('');
    setImageUrl('/images/properties/apartment-facade.jpg');
    setFormError('');
    setEditorOpen(true);
  }

  function openEditModal(property: Property) {
    setEditing(property);
    setTitle(property.title);
    setLocation(property.location);
    setPrice(String(property.price));
    setType(property.type);
    setBedrooms(property.bedrooms != null ? String(property.bedrooms) : '');
    setBathrooms(property.bathrooms != null ? String(property.bathrooms) : '');
    setArea(property.area_sqft != null ? String(property.area_sqft) : '');
    setDescription(property.description ?? '');
    setImageUrl(property.image_url ?? '');
    setFormError('');
    setEditorOpen(true);
  }

  function handleTypeChange(nextType: PropertyType) {
    setType(nextType);
    if (nextType === 'Plot') {
      setBedrooms('');
      setBathrooms('');
    } else if (!bedrooms) {
      const match = nextType.match(/^(\d)BHK$/);
      if (match) setBedrooms(match[1]);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const res = await uploadPropertyImage(file, demoMode);
    setUploading(false);

    if (!res.ok || !res.url) {
      onNotify({ variant: 'error', title: 'Image upload failed', description: res.error });
      return;
    }

    setImageUrl(res.url);
    onNotify({ variant: 'success', title: 'Photo attached' });
  }

  async function handleSaveProperty(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    const priceNum = Number(price);
    if (!title.trim()) {
      setFormError('Property title is required.');
      return;
    }
    if (!location) {
      setFormError('Select a Nagpur locality.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError('Enter a valid INR price.');
      return;
    }

    setSaving(true);
    const res = await saveProperty(
      {
        title: title.trim(),
        location,
        price: priceNum,
        type,
        bedrooms: type === 'Plot' || !bedrooms ? null : Number(bedrooms),
        bathrooms: type === 'Plot' || !bathrooms ? null : Number(bathrooms),
        area_sqft: area ? Number(area) : null,
        description: description.trim() || null,
        image_url: imageUrl.trim() || null,
      },
      editing?.id,
      demoMode,
    );
    setSaving(false);

    if (!res.ok) {
      setFormError(res.error ?? 'Failed to save listing.');
      onNotify({ variant: 'error', title: 'Failed to save listing', description: res.error });
      return;
    }

    onNotify({
      variant: 'success',
      title: editing ? 'Property updated' : 'Property published',
      description: `${title.trim()} (${location})`,
    });
    setEditorOpen(false);
    onRefresh();
  }

  async function confirmRemove() {
    if (!deleting) return;
    setBusyDelete(true);
    const res = await deleteProperty(deleting.id, demoMode);
    setBusyDelete(false);

    if (!res.ok) {
      onNotify({ variant: 'error', title: 'Delete failed', description: res.error });
      return;
    }

    onNotify({ variant: 'success', title: 'Listing removed', description: deleting.title });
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
          onClick={openNewModal}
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

      {visibleProperties.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-white py-16 text-center">
          <Home className="h-9 w-9 text-muted/50" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-ink">No properties found</h2>
          <p className="mt-1 text-sm text-muted">Publish a listing to showcase it on your Nagpur storefront.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProperties.map((p) => {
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
                      onClick={() => openEditModal(p)}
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

      {/* Add / Edit Property Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-[65] flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setEditorOpen(false)}
        >
          <form
            onSubmit={handleSaveProperty}
            className="my-8 w-full max-w-2xl rounded-2xl border border-hairline bg-white p-6 shadow-lift animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">Inventory Editor</p>
                <h2 className="font-serif text-2xl font-bold text-ink">
                  {editing ? `Edit ${editing.title}` : 'Publish New Residence'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg p-1.5 text-muted hover:bg-stonebg hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Project / Property Title *</span>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Banyan Crest Residences"
                  className={inputCls}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Nagpur Locality *</span>
                <select required value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls}>
                  <option value="" disabled>
                    Select locality…
                  </option>
                  {NAGPUR_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">
                  Price in INR *{' '}
                  {Number(price) > 0 && <span className="font-mono text-brand-700">({formatINR(Number(price))})</span>}
                </span>
                <input
                  required
                  type="number"
                  min={100000}
                  step={50000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 8500000"
                  className={inputCls}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Configuration *</span>
                <select
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value as PropertyType)}
                  className={inputCls}
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Bedrooms</span>
                  <input
                    type="number"
                    min={0}
                    disabled={type === 'Plot'}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    placeholder="3"
                    className={`${inputCls} disabled:opacity-50`}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Bathrooms</span>
                  <input
                    type="number"
                    min={0}
                    disabled={type === 'Plot'}
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    placeholder="2"
                    className={`${inputCls} disabled:opacity-50`}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-ink">Area (sq.ft)</span>
                  <input
                    type="number"
                    min={100}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="1450"
                    className={inputCls}
                  />
                </label>
              </div>
            </div>

            {/* Photo Upload & Presets */}
            <div className="mt-5 rounded-2xl border border-hairline bg-canvas p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <ImagePlus className="h-4 w-4 text-brand-600" /> Property Photography
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Uploading…' : 'Upload Photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileUpload} />
                </label>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-[140px_1fr]">
                <div className="aspect-[16/10] overflow-hidden rounded-xl border border-hairline bg-white">
                  <PropertyImage src={imageUrl} alt={title || 'Preview'} className="h-full w-full object-cover" />
                </div>
                <div className="space-y-2.5">
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Paste https:// image URL or pick a preset below"
                    className={inputCls}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {PRESET_PHOTOS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                          imageUrl === preset.url
                            ? 'border-brand-600 bg-brand-50 text-brand-700'
                            : 'border-hairline bg-white text-muted hover:text-ink'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs font-semibold text-ink">Architectural Description</span>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Highlight corner orientation, metro proximity, parking, RERA status…"
                className={inputCls}
              />
            </label>

            {formError && <p className="mt-3 text-xs font-semibold text-red-600">{formError}</p>}

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-xl border border-hairline px-4 py-2.5 text-xs font-semibold text-ink hover:bg-stonebg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
              >
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Publish Residence'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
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
