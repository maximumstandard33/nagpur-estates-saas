import { describe, expect, it } from 'vitest';
import { SAMPLE_BROKER_PROFILE, SAMPLE_PROPERTIES } from '@/data/sample-data';
import { buildBrochureHtml } from '@/lib/brochure';

describe('buildBrochureHtml', () => {
  it('embeds full CSS styles, active theme palette, and escapes XSS safely', () => {
    const html = buildBrochureHtml({
      data: {
        name: '<script>alert("xss")</script>',
        phone: '+91 98230 45120',
        email: 'client@example.com',
        location: 'Civil Lines',
      },
      properties: SAMPLE_PROPERTIES.slice(0, 1),
      profile: SAMPLE_BROKER_PROFILE,
      theme: 'royal',
      origin: 'https://nagpurestates.example',
    });

    expect(html).toContain('--brand: #1E3A5F');
    expect(html).not.toContain('<script>alert("xss")</script>');
    expect(html).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
    expect(html).toContain('https://nagpurestates.example/images/properties/apartment-facade.jpg');
    expect(html).toContain('Est. EMI');
  });
});
