import type { ThemeColor } from '@/types/real-estate';

export type ThemePalette = {
  id: ThemeColor;
  label: string;
  subtitle: string;
  swatch: string;
  swatchDark: string;
  swatchSoft: string;
  accentHex: string;
  gradient: string;
};

export const THEME_PALETTES: ThemePalette[] = [
  {
    id: 'emerald',
    label: 'Forest Canopy',
    subtitle: 'Architectural pine & warm limestone',
    swatch: '#1B4332',
    swatchDark: '#0F291E',
    swatchSoft: '#EDF4F0',
    accentHex: '#B68A3E',
    gradient: 'from-[#1B4332] to-[#0D2219]',
  },
  {
    id: 'royal',
    label: 'Indigo Atelier',
    subtitle: 'Deep navy & warm bronze highlights',
    swatch: '#1E3A5F',
    swatchDark: '#102036',
    swatchSoft: '#EEF3F9',
    accentHex: '#C2883A',
    gradient: 'from-[#1E3A5F] to-[#0F1E33]',
  },
  {
    id: 'slate',
    label: 'Obsidian Slate',
    subtitle: 'Monochrome charcoal & brushed sand',
    swatch: '#272B30',
    swatchDark: '#111417',
    swatchSoft: '#F2F3F5',
    accentHex: '#B5854B',
    gradient: 'from-[#272B30] to-[#111417]',
  },
  {
    id: 'amber',
    label: 'Terracotta Brass',
    subtitle: 'Earthy umber & sunlit copper',
    swatch: '#7C3A1D',
    swatchDark: '#3E1B0C',
    swatchSoft: '#FBF3EE',
    accentHex: '#D49A3A',
    gradient: 'from-[#7C3A1D] to-[#3A190B]',
  },
];

export function getThemePalette(theme: ThemeColor | string | null | undefined): ThemePalette {
  return THEME_PALETTES.find((p) => p.id === theme) ?? THEME_PALETTES[0];
}

export function applyTheme(theme: ThemeColor | string | null | undefined) {
  if (typeof document === 'undefined') return;
  const palette = getThemePalette(theme);
  document.documentElement.classList.remove('theme-emerald', 'theme-royal', 'theme-slate', 'theme-amber');
  document.documentElement.classList.add(`theme-${palette.id}`);
}

export function themeGradient(theme: ThemeColor | string | null | undefined): string {
  return getThemePalette(theme).gradient;
}
