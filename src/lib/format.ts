import type { EmiBreakdown, Lead, Property } from '@/types/real-estate';

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '₹0';
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    const l = amount / 100000;
    return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(2)} L`;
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
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function calculateEmi(
  propertyPrice: number,
  downPaymentPercent: number,
  annualRatePercent: number,
  tenureYears: number,
): EmiBreakdown {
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

  let monthlyEmi: number;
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

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

export function leadsToCsv(leads: Lead[], properties: Property[]): string {
  const titleMap = new Map(properties.map((p) => [p.id, `${p.title} (${p.location})`]));
  const escapeCell = (cell: string) => `"${cell.replace(/"/g, '""')}"`;

  const headers = ['Name', 'Phone', 'Email', 'Property', 'Status', 'Message', 'Created At'];
  const rows = leads.map((lead) => [
    lead.name,
    lead.phone,
    lead.email ?? '',
    lead.property_id ? titleMap.get(lead.property_id) ?? '' : 'General Callback',
    lead.status,
    lead.message ?? '',
    lead.created_at,
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
}
