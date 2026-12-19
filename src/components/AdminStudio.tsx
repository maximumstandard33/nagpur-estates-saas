import { useEffect, useState } from 'react';
import { Building2, Check, Palette, Phone } from 'lucide-react';
import { saveBrokerProfile } from '@/lib/api';
import { applyTheme, getThemePalette, THEME_PALETTES } from '@/lib/theme';
import type { BrokerProfile, ThemeColor, ToastMessage } from '@/types';

const inputCls =
  'w-full rounded-xl border border-hairline bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-100';

interface AdminStudioProps {
  profile: BrokerProfile | null;
  demoMode: boolean;
  onSaved: () => void;
  onNotify: (msg: ToastMessage) => void;
}

// Brand Studio tab: lets the broker edit company info, preview themes live, and save to Supabase
export function AdminStudio({ profile, demoMode, onSaved, onNotify }: AdminStudioProps) {
  const [companyName, setCompanyName] = useState(profile?.company_name ?? 'Nagpur Prime Realtors');
  const [phoneNumber, setPhoneNumber] = useState(profile?.phone_number ?? '');
  const [tagline, setTagline] = useState(profile?.tagline ?? '');
  const [themeColor, setThemeColor] = useState<ThemeColor>(profile?.theme_color ?? 'emerald');
  const [saving, setSaving] = useState(false);

  // Sync form fields when broker profile loads from Supabase
  useEffect(() => {
    if (!profile) return;
    setCompanyName(profile.company_name);
    setPhoneNumber(profile.phone_number);
    setTagline(profile.tagline ?? '');
    setThemeColor(profile.theme_color);
  }, [profile]);

  function handleThemePick(nextTheme: ThemeColor) {
    setThemeColor(nextTheme);
    applyTheme(nextTheme);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!companyName.trim() || !phoneNumber.trim()) {
      onNotify({ variant: 'error', title: 'Company name and phone number are required' });
      return;
    }

    setSaving(true);
    const res = await saveBrokerProfile(
      {
        company_name: companyName.trim(),
        phone_number: phoneNumber.trim(),
        tagline: tagline.trim() || null,
        theme_color: themeColor,
      },
      profile?.id,
      demoMode,
    );
    setSaving(false);

    if (!res.ok) {
      onNotify({ variant: 'error', title: 'Could not save brand settings', description: res.error });
      return;
    }

    onNotify({ variant: 'success', title: 'Brand Studio saved', description: 'Public storefront updated.' });
    onSaved();
  }

  const previewPalette = getThemePalette(themeColor);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-700">Identity &amp; Theme</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink">Brand Studio</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-hairline bg-white p-6 shadow-soft">
            <h2 className="font-serif text-2xl font-bold text-ink">Brokerage Details</h2>
            <p className="mt-1 text-xs text-muted">Shown across your public landing page, headers, and PDF dossiers.</p>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Company Name *</span>
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Nagpur Prime Realtors"
                  className={inputCls}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Direct Desk Phone *</span>
                <input
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98230 45120"
                  className={inputCls}
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-ink">Advisory Tagline</span>
                <textarea
                  rows={2}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="RERA-verified residences and plots across Nagpur."
                  className={inputCls}
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-hairline bg-white p-6 shadow-soft">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-brand-600" />
              <h2 className="font-serif text-2xl font-bold text-ink">Architectural Palette</h2>
            </div>
            <p className="mt-1 text-xs text-muted">Restyles public storefront CSS variables and downloaded brochures.</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {THEME_PALETTES.map((p) => {
                const selected = themeColor === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleThemePick(p.id)}
                    className={`relative rounded-xl border-2 p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-300 transition ${
                      selected ? 'border-brand-600 bg-brand-50/40' : 'border-hairline bg-canvas hover:border-brand-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
                        style={{ backgroundColor: p.swatch }}
                      />
                      <div>
                        <p className="text-sm font-bold text-ink">{p.label}</p>
                        <p className="text-[11px] text-muted">{p.subtitle}</p>
                      </div>
                    </div>
                    {selected && (
                      <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? 'Saving Brand…' : 'Save Brand Studio'}
          </button>
        </form>

        {/* Live miniature storefront preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-hairline bg-white p-5 shadow-soft">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">Live Storefront Preview</p>
            <div className="mt-3 overflow-hidden rounded-xl border border-hairline bg-canvas">
              <div className="flex items-center justify-between border-b border-hairline bg-white px-4 py-2.5">
                <span className="flex items-center gap-2 font-serif text-sm font-bold text-ink">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-md text-white"
                    style={{ backgroundColor: previewPalette.swatch }}
                  >
                    <Building2 className="h-3.5 w-3.5" />
                  </span>
                  {companyName || 'Your Company'}
                </span>
                <span className="text-[10px] font-semibold text-muted">{previewPalette.label}</span>
              </div>

              <div
                className="p-5 text-white"
                style={{
                  background: `linear-gradient(135deg, ${previewPalette.swatch}, ${previewPalette.swatchDark})`,
                }}
              >
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: previewPalette.accentHex }}
                >
                  Nagpur Portfolio
                </p>
                <h3 className="mt-1 font-serif text-xl font-bold leading-snug">
                  {companyName || 'Nagpur Prime Realtors'}
                </h3>
                <p className="mt-1.5 text-xs text-white/80">
                  {tagline || 'Curated residences & plots across Nagpur.'}
                </p>
                {phoneNumber && (
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-[11px] font-semibold">
                    <Phone className="h-3 w-3" /> {phoneNumber}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
