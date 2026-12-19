# Nagpur Estates

Property storefront and broker CRM built for residential real estate listings in Nagpur. Visitors can filter listings, compare shortlisted properties, calculate home loan EMIs, and generate a printable/downloadable brochure; the broker manages inventory, branding themes, and incoming leads behind Supabase authentication.

**Live app:** https://nagpur-estates-saas.vercel.app/

> **Reviewer note:** To inspect the admin CRM without an account, open `/login` and click **Try Interactive Demo Studio**. All edits in demo mode run against `localStorage` and do not modify the live database.

---

## Routes & Capabilities

| Route | Access | What it does |
| --- | --- | --- |
| `/` | Public | Searchable listing catalog synced to URL params (`q`, `location`, `type`, `maxPrice`, `sort`), locality micro-market cards, 3-property compare modal, and callback form with brochure generation |
| `/properties/:id` | Public | Property specs, Nagpur locality benchmark rate, interactive EMI calculator (down payment, rate, tenure), and property-linked inquiry form |
| `/login` | Public | Broker email/password sign-in via Supabase Auth, plus local Demo Studio entry |
| `/admin` | Protected | Overview KPIs, property CRUD with Supabase Storage image upload (`property-images`), Kanban/list lead pipeline (`new` -> `contacted` -> `closed`) with CSV export, and live theme switcher |

---

## Technical Decisions

- **Row-Level Security & anonymous lead capture:** In `supabase/migrations/20261206000000_auth_rls_and_storage.sql`, `anon` can `SELECT` from `broker_profile` and `properties`, and only `INSERT` validated rows into `leads`. Because `anon` has no `SELECT` policy on `leads`, `submitLead()` in `src/lib/api.ts` intentionally omits `.select()` after `.insert()` (`Prefer: return=minimal`).
- **Dual Live / Demo data flow:** `src/lib/api.ts` routes reads and writes between Supabase and `localStorage` demo data (`src/data/sampleData.ts`), allowing portfolio reviewers to add listings, upload demo images, and move leads in an isolated sandbox.
- **Self-contained brochure export:** `buildBrochureHtml()` in `src/lib/brochure.ts` builds a standalone HTML file with inline CSS matching the broker's active theme palette (`emerald`, `royal`, `slate`, `amber`), escaping dynamic text (`escapeHtml`) and filtering image URLs (`sanitizeUrl`).
- **Theming without rebuilds:** `src/theme.css` defines 4 CSS-variable palettes applied on `<html>` (`applyTheme()`), mapped into Tailwind's `brand-*` scale in `tailwind.config.js`.

---

## Project Layout

```text
src/
  components/    # Navbar, PropertyCard, PropertyImage, EmiCalculator, LeadForm, BrochureModal, CompareModal, ConfirmDialog, AdminProperties, AdminLeads, AdminStudio
  data/          # Curated Nagpur sample listings & leads for demo mode (sampleData.ts)
  lib/           # supabase.ts, api.ts, helpers.ts, brochure.ts, theme.ts
  pages/         # StorefrontPage, PropertyDetailPage, LoginPage, AdminPage
  types.ts       # Domain interfaces and Nagpur locality/budget constants
  App.tsx        # BrowserRouter routes, auth session state, shortlist state, toast banner
supabase/
  migrations/    # Schema, theme column, and production RLS + storage bucket SQL
```

---

## Local Development

```bash
npm install
cp .env.example .env   # add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Apply the three SQL files in `supabase/migrations/` in chronological order in your Supabase SQL Editor before using live Auth, Storage uploads, or database writes.

### Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```
