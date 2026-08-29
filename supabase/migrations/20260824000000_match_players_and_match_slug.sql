-- =============================================================================
-- Migration: match_players table + matches.slug column
-- =============================================================================

-- ── 1. Add slug column to matches ──────────────────────────────────────────

alter table matches add column slug text;

create unique index idx_matches_slug on matches (slug);

-- ── 2. Create match_players table ──────────────────────────────────────────
--
-- Stores the Playing XI for each match, per team.
-- Source: Cricsheet info.players (match-level player lists per team).
-- One row per player per match.

create table match_players (
  id              uuid primary key default gen_random_uuid(),
  match_id        uuid not null references matches(id) on delete cascade,
  team_id         uuid not null references teams(id),
  player_id       uuid not null references players(id),
  playing_order   smallint,
  is_captain      boolean not null default false,
  is_wicketkeeper boolean not null default false,

  unique (match_id, player_id)
);

create index idx_match_players_match on match_players (match_id);
create index idx_match_players_team on match_players (match_id, team_id);
create index idx_match_players_player on match_players (player_id);

-- ── 3. RLS ─────────────────────────────────────────────────────────────────

alter table match_players enable row level security;

create policy "public read" on match_players
  for select using (true);
