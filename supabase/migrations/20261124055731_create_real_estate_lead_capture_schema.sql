/*
# Real Estate Lead Capture Schema

## Purpose
A multi-tenant real estate lead capture web app. A broker enters their company
profile and property listings through an admin dashboard; the public landing page
displays the company and properties and lets visitors submit lead inquiries.

No authentication is used — this is a single shared broker workspace where the
broker manages content and the public can view it and submit leads. All access
runs as the anon role.

## New Tables

1. `broker_profile`
   - `id` (uuid, primary key)
   - `company_name` (text, not null) — the brokerage / company display name
   - `phone_number` (text, not null) — contact phone shown on landing page
   - `tagline` (text, nullable) — optional marketing tagline
   - `created_at` (timestamptz, default now())
   - `updated_at` (timestamptz, default now())

2. `properties`
   - `id` (uuid, primary key)
   - `title` (text, not null) — e.g. "Sunshine Residency"
   - `location` (text, not null) — e.g. Besa, Wardha Road, Manish Nagar
   - `price` (numeric, not null) — price in INR
   - `type` (text, not null) — e.g. 2BHK, 3BHK, 4BHK
   - `description` (text, nullable) — optional longer description
   - `bedrooms` (int, nullable) — derived from type for display
   - `bathrooms` (int, nullable)
   - `area_sqft` (int, nullable) — carpet/built-up area
   - `image_url` (text, nullable) — optional listing photo URL
   - `created_at` (timestamptz, default now())

3. `leads`
   - `id` (uuid, primary key)
   - `name` (text, not null) — visitor name
   - `phone` (text, not null) — visitor phone
   - `email` (text, nullable) — optional visitor email
   - `message` (text, nullable) — inquiry message
   - `property_id` (uuid, nullable, references properties) — optional property of interest
   - `status` (text, not null default 'new') — new / contacted / closed
   - `created_at` (timestamptz, default now())

## Security
- RLS enabled on all three tables.
- All tables are intentionally public/shared (no auth): broker content is meant
  to be seen by the public, and leads are submitted by anonymous visitors.
- Policies use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)`
  because this is a single-tenant shared-content app, not multi-user data.
- CRUD grants to `anon, authenticated` on all tables.
*/

CREATE TABLE IF NOT EXISTS broker_profile (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  phone_number text NOT NULL,
  tagline text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE broker_profile ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON broker_profile TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_broker_profile" ON broker_profile;
CREATE POLICY "anon_select_broker_profile"
ON broker_profile FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_broker_profile" ON broker_profile;
CREATE POLICY "anon_insert_broker_profile"
ON broker_profile FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_broker_profile" ON broker_profile;
CREATE POLICY "anon_update_broker_profile"
ON broker_profile FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_broker_profile" ON broker_profile;
CREATE POLICY "anon_delete_broker_profile"
ON broker_profile FOR DELETE
TO anon, authenticated USING (true);


CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  location text NOT NULL,
  price numeric NOT NULL,
  type text NOT NULL,
  description text,
  bedrooms int,
  bathrooms int,
  area_sqft int,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON properties TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_properties" ON properties;
CREATE POLICY "anon_select_properties"
ON properties FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_properties" ON properties;
CREATE POLICY "anon_insert_properties"
ON properties FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_properties" ON properties
;
CREATE POLICY "anon_update_properties"
ON properties FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_properties" ON properties;
CREATE POLICY "anon_delete_properties"
ON properties FOR DELETE
TO anon, authenticated USING (true);


CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  email text,
  message text,
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON leads TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_leads" ON leads;
CREATE POLICY "anon_select_leads"
ON leads FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_leads" ON leads;
CREATE POLICY "anon_insert_leads"
ON leads FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_leads" ON leads;
CREATE POLICY "anon_update_leads"
ON leads FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_leads" ON leads;
CREATE POLICY "anon_delete_leads"
ON leads FOR DELETE
TO anon, authenticated USING (true);
