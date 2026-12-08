import { useEffect, useState } from 'react';
import { ImagePlus, Upload, X } from 'lucide-react';
import { PropertyImage } from '@/components/ui/PropertyImage';
import { useToast } from '@/components/ui/ToastProvider';
import { formatINR } from '@/lib/format';
import { saveProperty, uploadPropertyImage } from '@/services/real-estate-service';
import { NAGPUR_LOCATIONS, PROPERTY_TYPES, type Property, type PropertyType } from '@/types/real-estate';

const PRESET_PHOTOS = [
  { label: 'Modern Tower', url: '/images/properties/apartment-facade.jpg' },
  { label: 'Luxury Interior', url: '/images/properties/luxury-interior.jpg' },
  { label: 'Villa Courtyard', url: '/images/properties/modern-villa.jpg' },
  { label: 'Green Boulevard', url: '/images/properties/residential-avenue.jpg' },
];

type PropertyEditorModalProps = {
  open: boolean;
  existing: Property | null;
  demoMode: boolean;
  onClose: () => void;
  onSaved: () => void;
};

const inputCls =
  'w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100';

export function PropertyEditorModal({ open, existing, demoMode, onClose, onSaved }: PropertyEditorModalProps) {
  const { notify } = useToast();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState<PropertyType>('3BHK');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [area, setArea] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (existing) {
      setTitle(existing.title);
      setLocation(existing.location);
      setPrice(String(existing.price));
      setType(existing.type);
      setBedrooms(existing.bedrooms != null ? String(existing.bedrooms) : '');
      setBathrooms(existing.bathrooms != null ? String(existing.bathrooms) : '');
      setArea(existing.area_sqft != null ? String(existing.area_sqft) : '');
      setDescription(existing.description ?? '');
      setImageUrl(existing.image_url ?? '');
    } else {
      setTitle('');
      setLocation('Besa');
      setPrice('');
      setType('3BHK');
      setBedrooms('3');
      setBathrooms('2');
      setArea('');
      setDescription('');
      setImageUrl('/images/properties/apartment-facade.jpg');
    }
  }, [open, existing]);

  if (!open) return null;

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

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const res = await uploadPropertyImage(file, demoMode);
    setUploading(false);
    if (!res.ok) {
      notify({ variant: 'error', title: 'Image upload failed', description: res.error });
      return;
    }
    setImageUrl(res.data);
    notify({ variant: 'success', title: 'Photo attached' });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const priceNum = Number(price);
    if (!title.trim()) {
      setError('Property title is required.');
      return;
    }
    if (!location) {
      setError('Select a Nagpur locality.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError('Enter a valid INR price.');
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
      existing?.id,
      demoMode,
    );
    setSaving(false);

    if (!res.ok) {
      setError(res.error);
      notify({ variant: 'error', title: 'Failed to save listing', description: res.error });
      return;
    }

    notify({
      variant: 'success',
      title: existing ? 'Property updated' : 'Property published',
      description: `${title.trim()} (${location})`,
    });
    onSaved();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[65] flex items-start justify-center overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="my-8 w-full max-w-2xl rounded-2xl border border-hairline bg-white p-6 shadow-lift animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-hairline pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">Inventory Editor</p>
            <h2 className="font-serif text-2xl font-bold text-ink">
              {existing ? `Edit ${existing.title}` : 'Publish New Residence'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-stonebg hover:text-ink">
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
              Price in INR * {Number(price) > 0 && <span className="font-mono text-brand-700">({formatINR(Number(price))})</span>}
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
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileSelect} />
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

        {error && <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>}

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-hairline pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-hairline px-4 py-2.5 text-xs font-semibold text-ink hover:bg-stonebg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : existing ? 'Save Changes' : 'Publish Residence'}
          </button>
        </div>
      </form>
    </div>
  );
}
