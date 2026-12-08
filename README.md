# Nagpur Estates — Real Estate Lead Capture & Broker CRM

A full-stack real estate storefront, property comparison portal, and authenticated broker CRM built for Nagpur residential micro-markets using **React 18**, **TypeScript**, **Tailwind CSS**, **React Router**, and **Supabase** (Postgres, Auth, RLS, Storage).

## Features

### Public Storefront (`/`, `/properties/:id`)
- **Architectural Portfolio Storefront**: Editorial serif & tabular-numeral design with dynamic CSS-variable themes (`Forest Canopy`, `Indigo Atelier`, `Obsidian Slate`, `Terracotta Brass`).
- **URL-Synced Multi-Filter Catalog**: Search by keyword, Nagpur locality (`Civil Lines`, `Dharampeth`, `MIHAN`, `Besa`, `Wardha Road`, `Manish Nagar`, etc.), property type, budget ceiling, and sort order (`?location=...&type=...&maxPrice=...`).
- **Property Detail & Home Loan EMI Planner**: Dedicated `/properties/:id` view with neighborhood price benchmarks and an interactive down-payment / interest-rate / tenure EMI calculator.
- **Side-by-Side Compare Shortlist**: Bookmark up to 3 listings (`localStorage` persisted) to compare price, rate per sq.ft, area, and estimated EMI.
- **Instant Brochure Dossier**: Validated callback/inquiry form that inserts leads into Supabase and generates a theme-matched printable PDF or downloadable standalone HTML brochure.

### Authenticated Broker Studio (`/login`, `/admin`)
- **Protected CRM & Demo Sandbox**: Secured via Supabase Email/Password Auth + Row-Level Security (`anon` can read listings and insert leads only; `authenticated` users manage inventory, leads, and brand settings), plus an isolated `localStorage` **Demo Studio** for portfolio exploration.
- **Overview Metrics**: Portfolio valuation, active listings count, lead conversion rate, and Nagpur locality distribution.
- **Inventory Management**: Add, edit, and delete listings with INR formatting preview, preset architectural photography, or Supabase Storage image upload (`property-images` bucket).
- **Leads Pipeline**: Kanban board and filterable list view (`new` → `contacted` → `closed`), click-to-call (`tel:`), and one-click CSV export.
- **Brand Studio**: Live miniature storefront preview while customizing company profile and CSS theme palette.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v7, Lucide React
- **Backend & Security**: Supabase Postgres, Supabase Auth, Row-Level Security (RLS), Supabase Storage
- **Testing**: Vitest, React Testing Library, jsdom

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   ```
3. Run the SQL migrations in `supabase/migrations/` in order inside your Supabase SQL Editor.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start local Vite development server
- `npm run typecheck` — Run TypeScript type checking
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit and component tests
- `npm run build` — Build production bundle in `dist/`
