import { calculateEmi, escapeHtml, formatDate, formatINR, formatINRFull, formatPricePerSqft, sanitizeUrl } from '@/lib/format';
import { getThemePalette } from '@/lib/theme';
import type { BrokerProfile, BrochureData, Property, ThemeColor } from '@/types/real-estate';

type BuildBrochureInput = {
  data: BrochureData;
  properties: Property[];
  profile: BrokerProfile | null;
  theme: ThemeColor;
  origin?: string;
};

export function buildBrochureHtml({ data, properties, profile, theme, origin = '' }: BuildBrochureInput): string {
  const palette = getThemePalette(theme);
  const companyName = escapeHtml(profile?.company_name ?? 'Nagpur Prime Realtors');
  const phone = escapeHtml(profile?.phone_number ?? '');
  const tagline = escapeHtml(profile?.tagline ?? 'Curated residential properties and investment plots across Nagpur.');
  const visitorName = escapeHtml(data.name);
  const visitorPhone = escapeHtml(data.phone);
  const visitorEmail = data.email ? escapeHtml(data.email) : '';
  const locationLabel = escapeHtml(data.location);
  const generatedAt = escapeHtml(formatDate(new Date().toISOString()));

  const propertyCards = properties.length
    ? properties
        .map((p) => {
          const safeImg = sanitizeUrl(p.image_url);
          const resolvedImg = safeImg && safeImg.startsWith('/') && origin ? `${origin}${safeImg}` : safeImg;
          const perSqft = formatPricePerSqft(p.price, p.area_sqft);
          const emi = calculateEmi(p.price, 20, 8.65, 20);
          const specs = [
            p.bedrooms != null ? `${p.bedrooms} Beds` : null,
            p.bathrooms != null ? `${p.bathrooms} Baths` : null,
            p.area_sqft != null ? `${p.area_sqft.toLocaleString('en-IN')} sq.ft` : null,
          ]
            .filter(Boolean)
            .map((s) => `<span>${escapeHtml(s!)}</span>`)
            .join(' &middot; ');

          return `
            <article class="card">
              <div class="card-media">
                ${
                  resolvedImg
                    ? `<img src="${escapeHtml(resolvedImg)}" alt="${escapeHtml(p.title)}" />`
                    : `<div class="card-placeholder">${escapeHtml(p.type)}</div>`
                }
                <span class="tag">${escapeHtml(p.type)}</span>
              </div>
              <div class="card-body">
                <div class="card-top">
                  <div>
                    <p class="loc">${escapeHtml(p.location)}, Nagpur</p>
                    <h3>${escapeHtml(p.title)}</h3>
                  </div>
                  <div class="price-col">
                    <p class="price">${escapeHtml(formatINR(p.price))}</p>
                    <p class="price-sub">${escapeHtml(formatINRFull(p.price))}${perSqft ? ` &middot; ${escapeHtml(perSqft)}` : ''}</p>
                  </div>
                </div>
                ${p.description ? `<p class="desc">${escapeHtml(p.description)}</p>` : ''}
                <div class="card-foot">
                  <div class="specs">${specs || 'Ready for inspection'}</div>
                  <div class="emi">Est. EMI ~ ${escapeHtml(formatINR(emi.monthlyEmi))}/mo</div>
                </div>
              </div>
            </article>
          `;
        })
        .join('\n')
    : `<div class="empty">No active listings recorded in ${locationLabel} right now. Contact ${companyName} directly for off-market options.</div>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Property Portfolio — ${visitorName} | ${companyName}</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --brand: ${palette.swatch};
      --brand-dark: ${palette.swatchDark};
      --brand-soft: ${palette.swatchSoft};
      --accent: ${palette.accentHex};
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #F5F2EC;
      color: #161816;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      line-height: 1.55;
      padding: 32px 16px;
    }
    .sheet {
      max-width: 860px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #E5E0D8;
      border-radius: 16px;
      overflow: hidden;
    }
    .hero {
      background: linear-gradient(135deg, var(--brand), var(--brand-dark));
      color: #FAF8F5;
      padding: 40px 36px;
    }
    .eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 10px;
    }
    .hero h1 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 36px;
      font-weight: 700;
      line-height: 1.12;
      margin-bottom: 8px;
    }
    .hero p {
      font-size: 14px;
      opacity: 0.86;
      max-width: 560px;
    }
    .hero-meta {
      margin-top: 20px;
      display: flex;
      flex-wrap: wrap;
      gap: 18px;
      font-size: 13px;
      opacity: 0.92;
    }
    .content { padding: 32px 36px; }
    .client-box {
      background: var(--brand-soft);
      border: 1px solid #E5E0D8;
      border-left: 4px solid var(--brand);
      border-radius: 10px;
      padding: 18px 20px;
      margin-bottom: 28px;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .client-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--brand);
      margin-bottom: 4px;
    }
    .client-name { font-size: 18px; font-weight: 700; }
    .client-sub { font-size: 13px; color: #525652; }
    .section-head {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 26px;
      font-weight: 700;
      margin-bottom: 16px;
      color: #161816;
    }
    .card {
      border: 1px solid #E5E0D8;
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 16px;
      display: grid;
      grid-template-columns: 220px 1fr;
    }
    .card-media {
      position: relative;
      background: var(--brand-soft);
      min-height: 165px;
    }
    .card-media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .card-placeholder {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: var(--brand);
      font-size: 18px;
    }
    .tag {
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(255, 255, 255, 0.94);
      color: #161816;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .card-body {
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
    }
    .card-top {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: flex-start;
    }
    .loc {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--brand);
      margin-bottom: 2px;
    }
    .card-top h3 { font-size: 18px; font-weight: 700; color: #161816; }
    .price-col { text-align: right; flex-shrink: 0; }
    .price { font-size: 20px; font-weight: 800; color: var(--brand); }
    .price-sub { font-size: 11px; color: #6B706B; }
    .desc { font-size: 13px; color: #4C504C; }
    .card-foot {
      border-top: 1px solid #EFECE6;
      padding-top: 10px;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 12px;
      color: #4C504C;
    }
    .emi { font-weight: 600; color: #161816; }
    .empty {
      border: 1px dashed #D5CFC5;
      border-radius: 12px;
      padding: 32px;
      text-align: center;
      color: #6B706B;
      font-size: 14px;
    }
    .footer {
      background: #FAF8F5;
      border-top: 1px solid #E5E0D8;
      padding: 20px 36px;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 12px;
      color: #6B706B;
    }
    @media (max-width: 640px) {
      .card { grid-template-columns: 1fr; }
      .card-top { flex-direction: column; }
      .price-col { text-align: left; }
    }
  </style>
</head>
<body>
  <main class="sheet">
    <header class="hero">
      <p class="eyebrow">Curated Property Dossier &middot; Nagpur</p>
      <h1>${companyName}</h1>
      <p>${tagline}</p>
      <div class="hero-meta">
        ${phone ? `<span>Direct Desk: ${phone}</span>` : ''}
        <span>Location Focus: ${locationLabel}</span>
        <span>Generated: ${generatedAt}</span>
      </div>
    </header>
    <section class="content">
      <div class="client-box">
        <div>
          <p class="client-label">Prepared Exclusively For</p>
          <p class="client-name">${visitorName}</p>
          <p class="client-sub">${visitorPhone}${visitorEmail ? ` &middot; ${visitorEmail}` : ''}</p>
        </div>
        <div>
          <p class="client-label">Shortlist Criteria</p>
          <p class="client-sub">${locationLabel}, Nagpur</p>
          <p class="client-sub">${properties.length} curated ${properties.length === 1 ? 'listing' : 'listings'}</p>
        </div>
      </div>
      <h2 class="section-head">Selected Residences in ${locationLabel}</h2>
      ${propertyCards}
    </section>
    <footer class="footer">
      <span>${companyName}${phone ? ` &middot; ${phone}` : ''}</span>
      <span>Indicative EMI assumes 20% down payment, 8.65% p.a. over 20 years.</span>
    </footer>
  </main>
</body>
</html>`;
}
