-- Add profile columns to players table.
-- These columns are already referenced by the frontend (lib/supabase/team-queries.ts)
-- but were missing from the DB schema.

ALTER TABLE players
  ADD COLUMN IF NOT EXISTS image_url     text,
  ADD COLUMN IF NOT EXISTS role          text,
  ADD COLUMN IF NOT EXISTS nationality   text,
  ADD COLUMN IF NOT EXISTS jersey_number integer;
