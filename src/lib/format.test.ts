import { describe, expect, it } from 'vitest';
import {
  calculateEmi,
  escapeHtml,
  formatINR,
  formatINRFull,
  formatPricePerSqft,
  leadsToCsv,
  sanitizeUrl,
} from '@/lib/format';
import { SAMPLE_LEADS, SAMPLE_PROPERTIES } from '@/data/sample-data';

describe('INR & real estate formatting', () => {
  it('formats crores, lakhs, and small rupees cleanly', () => {
    expect(formatINR(16500000)).toBe('₹1.65 Cr');
    expect(formatINR(20000000)).toBe('₹2 Cr');
    expect(formatINR(6800000)).toBe('₹68 L');
    expect(formatINR(5450000)).toBe('₹54.50 L');
    expect(formatINR(85000)).toBe('₹85,000');
    expect(formatINRFull(5400000)).toBe('₹54,00,000');
  });

  it('computes price per sq.ft safely', () => {
    expect(formatPricePerSqft(6800000, 1420)).toBe('₹4,789/sq.ft');
    expect(formatPricePerSqft(6800000, null)).toBeNull();
    expect(formatPricePerSqft(6800000, 0)).toBeNull();
  });

  it('calculates monthly EMI and principal split accurately', () => {
    const res = calculateEmi(10000000, 20, 8.65, 20);
    expect(res.downPayment).toBe(2000000);
    expect(res.loanAmount).toBe(8000000);
    expect(res.monthlyEmi).toBeGreaterThan(69000);
    expect(res.monthlyEmi).toBeLessThan(72000);
    expect(res.principalSharePercent).toBeGreaterThan(40);
    expect(res.principalSharePercent).toBeLessThan(55);
  });

  it('sanitizes URLs and escapes HTML', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeUrl('https://example.com/photo.jpg')).toBe('https://example.com/photo.jpg');
    expect(sanitizeUrl('/images/properties/modern-villa.jpg')).toBe('/images/properties/modern-villa.jpg');
  });

  it('exports leads to CSV with proper headers and property titles', () => {
    const csv = leadsToCsv(SAMPLE_LEADS.slice(0, 1), SAMPLE_PROPERTIES);
    expect(csv).toContain('"Name","Phone","Email","Property","Status","Message","Created At"');
    expect(csv).toContain('"Aarav Deshmukh"');
    expect(csv).toContain('"Banyan Crest Residences (Civil Lines)"');
  });
});
