-- ============================================================
-- CricCity Architecture Fixes Migration
-- Reconciles live DB drift, adds critical missing features
-- ============================================================

-- ──────────────────────────────────────────────────────────────
-- 1. PLAYERS: Cricsheet registry ID
-- ──────────────────────────────────────────────────────────────
alter table players add column if not exists cricsheet_id bigint;
create unique index if not exists idx_players_cricsheet_id
  on players (cricsheet_id) where cricsheet_id is not null;

-- ──────────────────────────────────────────────────────────────
-- 2. MATCHES: Reconcile live-only columns + new metadata
-- ──────────────────────────────────────────────────────────────

-- Officials (exist in live DB, missing from migrations)
alter table matches add column if not exists umpire_1 text;
alter table matches add column if not exists umpire_2 text;
alter table matches add column if not exists third_umpire text;
alter table matches add column if not exists referee text;

-- DLS / result method (exist in live DB, missing from migrations)
alter table matches add column if not exists method text;
alter table matches add column if not exists revised_target_runs integer;
alter table matches add column if not exists revised_target_overs numeric;

-- New: match metadata from Cricsheet
alter table matches add column if not exists gender text;
alter table matches add column if not exists overs smallint;
alter table matches add column if not exists balls_per_over smallint default 6;
alter table matches add column if not exists event_group text;
alter table matches add column if not exists eliminator_team_id uuid references teams(id);

-- New: raw Cricsheet JSON preservation
alter table matches add column if not exists raw_cricsheet jsonb;
alter table matches add column if not exists cricsheet_data_version text;
alter table matches add column if not exists source_revision integer;
alter table matches add column if not exists source_file text;

-- ──────────────────────────────────────────────────────────────
-- 3. VENUES: Reconcile live-only columns
-- ──────────────────────────────────────────────────────────────
alter table venues add column if not exists also_known_as text[];
alter table venues add column if not exists former_name text[];
alter table venues add column if not exists region text;
alter table venues add column if not exists opened text;
alter table venues add column if not exists governing_body text;
alter table venues add column if not exists timezone text;
alter table venues add column if not exists ends text[];
alter table venues add column if not exists floodlights text;
alter table venues add column if not exists pitch_type text;
alter table venues add column if not exists ground_size text;
alter table venues add column if not exists formats_hosted text[];

-- ──────────────────────────────────────────────────────────────
-- 4. INNINGS: Super over support + DLS targets
-- ──────────────────────────────────────────────────────────────
alter table innings add column if not exists is_super_over boolean not null default false;
alter table innings add column if not exists target_runs integer;
alter table innings add column if not exists target_overs numeric;

-- Relax innings_number CHECK to allow super overs (3+)
-- Live DB already has (1,2,3,4); migration file has (1,2)
-- Widen to a practical range covering multiple super overs
alter table innings drop constraint if exists innings_innings_number_check;
alter table innings add constraint innings_innings_number_check
  check (innings_number between 1 and 10);

-- ──────────────────────────────────────────────────────────────
-- 5. MATCH PLAYERS: Enrichment columns
-- ──────────────────────────────────────────────────────────────
alter table match_players add column if not exists is_substitute boolean not null default false;
alter table match_players add column if not exists replaced_player_id uuid references players(id);

-- ──────────────────────────────────────────────────────────────
-- 6. INNINGS BATTING ENTRIES: Fix dismissal enum
-- ──────────────────────────────────────────────────────────────

-- Add retired_not_out to dismissal_type CHECK
alter table innings_batting_entries drop constraint if exists innings_batting_entries_dismissal_type_check;
alter table innings_batting_entries add constraint innings_batting_entries_dismissal_type_check
  check (dismissal_type in (
    'bowled', 'caught', 'lbw', 'run_out', 'stumped', 'hit_wicket',
    'retired_hurt', 'retired_out', 'retired_not_out',
    'obstructing_the_field', 'timed_out'
  ));

-- ──────────────────────────────────────────────────────────────
-- 7. MATCH SUBSTITUTIONS: Structured replacement data
-- ──────────────────────────────────────────────────────────────
create table if not exists match_substitutions (
  id              uuid primary key default gen_random_uuid(),
  match_id        uuid not null references matches(id) on delete cascade,
  team_id         uuid not null references teams(id),
  player_in_id    uuid not null references players(id),
  player_out_id   uuid references players(id),
  over_number     integer,
  innings_number  smallint,
  role            text,
  reason          text,
  raw_data        jsonb,
  created_at      timestamptz not null default now()
);

create index if not exists idx_match_substitutions_match on match_substitutions (match_id);

alter table match_substitutions enable row level security;
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'match_substitutions' and policyname = 'Public read match_substitutions') then
    create policy "Public read match_substitutions" on match_substitutions for select using (true);
  end if;
end $$;

-- ──────────────────────────────────────────────────────────────
-- 8. INGESTION LOG: Per-file tracking
-- ──────────────────────────────────────────────────────────────
create table if not exists ingestion_log (
  id              uuid primary key default gen_random_uuid(),
  match_id        uuid references matches(id) on delete set null,
  source_file     text not null,
  source_hash     text,
  data_version    text,
  revision        integer,
  status          text not null default 'running'
                    check (status in ('running', 'completed', 'failed', 'skipped')),
  error_message   text,
  started_at      timestamptz not null default now(),
  completed_at    timestamptz,
  ingestion_version text,
  created_at      timestamptz not null default now()
);

create unique index if not exists idx_ingestion_log_file on ingestion_log (source_file);
create index if not exists idx_ingestion_log_match on ingestion_log (match_id);
create index if not exists idx_ingestion_log_status on ingestion_log (status)
  where status = 'failed';

alter table ingestion_log enable row level security;

-- ──────────────────────────────────────────────────────────────
-- 9. CLEANUP: Drop duplicate columns from old migrations
--    (these exist from 20260808 migration on fresh deploy
--     but don't exist in live DB; drop is a no-op on live)
-- ──────────────────────────────────────────────────────────────
alter table teams drop column if exists instagram_url;
alter table teams drop column if exists twitter_url;
alter table teams drop column if exists facebook_url;
alter table teams drop column if exists youtube_url;
alter table players drop column if exists photo_url;
alter table players drop column if exists date_of_birth;

-- ──────────────────────────────────────────────────────────────
-- 10. UNIQUE CONSTRAINT: innings super over support
--     The existing unique(match_id, innings_number) stays valid
--     since super overs get innings_number 3, 4, etc.
-- ──────────────────────────────────────────────────────────────
-- No change needed — existing unique constraint handles it.
