import type { EmiResult, Lead, Property } from '@/types';

// Format Indian Rupee amounts into readable Cr (Crore) or L (Lakh) strings
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '₹0';
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(2)} L`;
  }
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatINRFull(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '₹0';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatPricePerSqft(price: number, areaSqft: number | null): string | null {
  if (!areaSqft || areaSqft <= 0 || !Number.isFinite(price)) return null;
  const perSqft = Math.round(price / areaSqft);
  return `₹${perSqft.toLocaleString('en-IN')}/sq.ft`;
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Standard reducing-balance home loan EMI formula: [P * r * (1+r)^n] / [(1+r)^n - 1]
export function calculateEmi(
  propertyPrice: number,
  downPaymentPercent: number,
  annualRatePercent: number,
  tenureYears: number,
): EmiResult {
  const safePrice = Math.max(0, propertyPrice);
  const clampedDown = Math.min(90, Math.max(0, downPaymentPercent));
  const downPayment = (safePrice * clampedDown) / 100;
  const loanAmount = Math.max(0, safePrice - downPayment);
  const months = Math.max(1, Math.round(tenureYears * 12));
  const monthlyRate = Math.max(0, annualRatePercent) / 12 / 100;

  if (loanAmount === 0) {
    return {
      loanAmount: 0,
      downPayment,
      monthlyEmi: 0,
      totalPayment: 0,
      totalInterest: 0,
      principalSharePercent: 100,
    };
  }

  let monthlyEmi = 0;
  if (monthlyRate === 0) {
    monthlyEmi = loanAmount / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyEmi = (loanAmount * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * months;
  const totalInterest = Math.max(0, totalPayment - loanAmount);
  const principalSharePercent = totalPayment > 0 ? Math.round((loanAmount / totalPayment) * 100) : 100;

  return {
    loanAmount: Math.round(loanAmount),
    downPayment: Math.round(downPayment),
    monthlyEmi: Math.round(monthlyEmi),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalInterest),
    principalSharePercent,
  };
}

// Prevent HTML injection (XSS) when embedding user text into downloadable brochures
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Allow only safe relative paths or http/https image URLs (blocks javascript: URLs)
export function sanitizeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

// Convert filtered leads into downloadable CSV text with quoted cells
export function leadsToCsv(leads: Lead[], properties: Property[]): string {
  function quoteCell(text: string): string {
    return `"${text.replace(/"/g, '""')}"`;
  }

  const headers = ['Name', 'Phone', 'Email', 'Property', 'Status', 'Message', 'Created At'];
  const rows = leads.map((lead) => {
    const matchedProperty = properties.find((p) => p.id === lead.property_id);
    const propertyLabel = matchedProperty ? `${matchedProperty.title} (${matchedProperty.location})` : 'General Callback';

    return [
      lead.name,
      lead.phone,
      lead.email ?? '',
      propertyLabel,
      lead.status,
      lead.message ?? '',
      lead.created_at,
    ];
  });

  const allLines = [headers, ...rows];
  return allLines.map((row) => row.map(quoteCell).join(',')).join('\n');
}

// Check if an ID is a Postgres UUID (sample IDs like "prop-civil-1" are not UUIDs)
export function isUuid(value: string | null | undefined): boolean {
  if (!value) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

// Simple browser localStorage helpers for visitor compare shortlist (max 3 IDs)
const SHORTLIST_KEY = 'nagpur_estates_shortlist_ids';

export function getShortlistIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SHORTLIST_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveShortlistIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}
