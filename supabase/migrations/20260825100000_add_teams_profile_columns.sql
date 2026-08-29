-- Add profile columns to teams table.
-- These columns are already referenced by the frontend (lib/supabase/team-queries.ts,
-- app/teams/[slug]/page.tsx) but were missing from the DB schema.

ALTER TABLE teams
  ADD COLUMN IF NOT EXISTS country          text,
  ADD COLUMN IF NOT EXISTS city             text,
  ADD COLUMN IF NOT EXISTS founded_year     integer,
  ADD COLUMN IF NOT EXISTS description      text,
  ADD COLUMN IF NOT EXISTS official_website text,
  ADD COLUMN IF NOT EXISTS owner            text,
  ADD COLUMN IF NOT EXISTS head_coach       text,
  ADD COLUMN IF NOT EXISTS primary_color    text,
  ADD COLUMN IF NOT EXISTS secondary_color  text,
  ADD COLUMN IF NOT EXISTS social_instagram text,
  ADD COLUMN IF NOT EXISTS social_x         text,
  ADD COLUMN IF NOT EXISTS social_facebook  text,
  ADD COLUMN IF NOT EXISTS social_youtube   text;
