-- ============================================================================
-- Add columns to teams and players tables for evergreen team profile pages
-- ============================================================================

-- Teams: profile fields
alter table teams add column if not exists country text;
alter table teams add column if not exists city text;
alter table teams add column if not exists founded_year integer;
alter table teams add column if not exists description text;
alter table teams add column if not exists home_venue_id uuid references venues(id);
alter table teams add column if not exists official_website text;
alter table teams add column if not exists owner text;
alter table teams add column if not exists head_coach text;
alter table teams add column if not exists primary_color text;
alter table teams add column if not exists secondary_color text;
alter table teams add column if not exists instagram_url text;
alter table teams add column if not exists twitter_url text;
alter table teams add column if not exists facebook_url text;
alter table teams add column if not exists youtube_url text;

-- Players: profile fields
alter table players add column if not exists photo_url text;
alter table players add column if not exists role text check (role in ('Batter', 'Bowler', 'All-rounder', 'Wicket-keeper'));
alter table players add column if not exists nationality text;
alter table players add column if not exists jersey_number integer;
alter table players add column if not exists date_of_birth date;

-- Index for team slug lookups (already unique, but ensure fast reads)
create index if not exists idx_teams_slug on teams (slug);

-- Index for player slug lookups
create index if not exists idx_players_slug on players (slug);
