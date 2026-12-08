/*
# Add brand theme color to broker profile

## Purpose
Adds a `theme_color` column so the broker can pick a brand accent color
(Emerald, Royal Blue, Deep Slate, Amber Gold) that dynamically restyles
the entire public landing page.

## Changes
1. Modified table: `broker_profile`
   - New column `theme_color` (text, not null, default 'emerald')
   - Stores one of: 'emerald', 'royal', 'slate', 'amber'
2. Security
   - No policy changes; existing anon/authenticated CRUD policies on
     broker_profile already cover UPDATE, so the new column is writable.
   - No new grants needed (UPDATE already granted on all columns).

## Notes
- Default 'emerald' preserves the existing look for any profile created
  before this migration.
- Uses IF NOT EXISTS via DO block so re-running is safe.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'broker_profile' AND column_name = 'theme_color'
  ) THEN
    ALTER TABLE broker_profile
      ADD COLUMN theme_color text NOT NULL DEFAULT 'emerald';
  END IF;
END $$;
