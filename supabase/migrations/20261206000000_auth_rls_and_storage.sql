/*
# Production Security, Auth RLS, Indexes, and Property Image Storage

## Purpose
Secures the Real Estate Lead Capture app for real-world deployment:
1. Public visitors (`anon`) can read `broker_profile` and `properties`, and submit validated `leads` (`INSERT`).
2. Only authenticated broker accounts (`auth.uid() IS NOT NULL`) can modify `broker_profile`, manage `properties`, and view/update/delete `leads`.
3. Adds performance indexes for location, creation order, lead status, and foreign key lookup.
4. Creates a `property-images` Supabase Storage bucket with public read and authenticated upload/update/delete policies.
*/

-- Tighten table-level privileges
REVOKE ALL ON broker_profile FROM anon;
GRANT SELECT ON broker_profile TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON broker_profile TO authenticated;

REVOKE ALL ON properties FROM anon;
GRANT SELECT ON properties TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON properties TO authenticated;

REVOKE ALL ON leads FROM anon;
GRANT INSERT ON leads TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON leads TO authenticated;

-- Helpful query indexes
CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(location);
CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_property_id ON leads(property_id);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);

-- Lock down broker_profile: public read, authenticated write
DROP POLICY IF EXISTS "anon_select_broker_profile" ON broker_profile;
DROP POLICY IF EXISTS "anon_insert_broker_profile" ON broker_profile;
DROP POLICY IF EXISTS "anon_update_broker_profile" ON broker_profile;
DROP POLICY IF EXISTS "anon_delete_broker_profile" ON broker_profile;

DROP POLICY IF EXISTS "public_read_broker_profile" ON broker_profile;
CREATE POLICY "public_read_broker_profile"
ON broker_profile FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_broker_profile" ON broker_profile;
CREATE POLICY "auth_insert_broker_profile"
ON broker_profile FOR INSERT
TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_update_broker_profile" ON broker_profile;
CREATE POLICY "auth_update_broker_profile"
ON broker_profile FOR UPDATE
TO authenticated
USING ((select auth.uid()) IS NOT NULL)
WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_delete_broker_profile" ON broker_profile;
CREATE POLICY "auth_delete_broker_profile"
ON broker_profile FOR DELETE
TO authenticated USING ((select auth.uid()) IS NOT NULL);

-- Lock down properties: public read, authenticated write
DROP POLICY IF EXISTS "anon_select_properties" ON properties;
DROP POLICY IF EXISTS "anon_insert_properties" ON properties;
DROP POLICY IF EXISTS "anon_update_properties" ON properties;
DROP POLICY IF EXISTS "anon_delete_properties" ON properties;

DROP POLICY IF EXISTS "public_read_properties" ON properties;
CREATE POLICY "public_read_properties"
ON properties FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "auth_insert_properties" ON properties;
CREATE POLICY "auth_insert_properties"
ON properties FOR INSERT
TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_update_properties" ON properties;
CREATE POLICY "auth_update_properties"
ON properties FOR UPDATE
TO authenticated
USING ((select auth.uid()) IS NOT NULL)
WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_delete_properties" ON properties;
CREATE POLICY "auth_delete_properties"
ON properties FOR DELETE
TO authenticated USING ((select auth.uid()) IS NOT NULL);

-- Lock down leads: validated public insert only, authenticated read/update/delete
DROP POLICY IF EXISTS "anon_select_leads" ON leads;
DROP POLICY IF EXISTS "anon_insert_leads" ON leads;
DROP POLICY IF EXISTS "anon_update_leads" ON leads;
DROP POLICY IF EXISTS "anon_delete_leads" ON leads;

DROP POLICY IF EXISTS "public_submit_leads" ON leads;
CREATE POLICY "public_submit_leads"
ON leads FOR INSERT
TO anon, authenticated
WITH CHECK (length(trim(name)) >= 2 AND length(trim(phone)) >= 6);

DROP POLICY IF EXISTS "auth_read_leads" ON leads;
CREATE POLICY "auth_read_leads"
ON leads FOR SELECT
TO authenticated USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_update_leads" ON leads;
CREATE POLICY "auth_update_leads"
ON leads FOR UPDATE
TO authenticated
USING ((select auth.uid()) IS NOT NULL)
WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_delete_leads" ON leads;
CREATE POLICY "auth_delete_leads"
ON leads FOR DELETE
TO authenticated USING ((select auth.uid()) IS NOT NULL);

-- Property images storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_read_property_images" ON storage.objects;
CREATE POLICY "public_read_property_images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'property-images');

DROP POLICY IF EXISTS "auth_upload_property_images" ON storage.objects;
CREATE POLICY "auth_upload_property_images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'property-images' AND (select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_update_property_images" ON storage.objects;
CREATE POLICY "auth_update_property_images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'property-images' AND (select auth.uid()) IS NOT NULL)
WITH CHECK (bucket_id = 'property-images' AND (select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "auth_delete_property_images" ON storage.objects;
CREATE POLICY "auth_delete_property_images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'property-images' AND (select auth.uid()) IS NOT NULL);
