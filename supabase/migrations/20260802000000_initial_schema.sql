-- ============================================================================
-- CricCity — Initial Schema
-- Phase 1: manual fixture entry + scorecard upload, thousands-of-leagues scale.
--
-- Workflow:
--   1. League setup (once/season): leagues, seasons, venues, teams, players,
--      season_squads.
--   2. Fixture entry (ongoing): matches row, status='upcoming'.
--   3. Scorecard upload (after each match):
--        matches -> 'completed'
--        insert 2 innings rows
--        insert innings_batting_entries / innings_bowling_entries
--          (one row per batter-innings / bowler-innings — this IS the
--          scorecard, not ball-by-ball)
--        call  select run_stats_service(match_id)
--   4. run_stats_service is ONE explicit RPC call from the app. It is not a
--      trigger — nothing fires automatically on INSERT. It calls a set of
--      independently-testable refresh_* functions, each owning one derived
--      table, so any single piece (say, Orange Cap) can be re-run alone if
--      a bug is found in just that calculation, without touching the rest.
-- ============================================================================

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. REFERENCE TABLES (entered once, reused across seasons)
-- ============================================================================

create table leagues (
  id                    uuid primary key default gen_random_uuid(),
  slug                  text not null unique,
  name                  text not null,
  short_name            text,
  competition_type      text not null check (competition_type in ('league', 'bilateral_series', 'tournament')),
  format                text not null check (format in ('T20', 'ODI')),
  description           text,
  logo_url              text,
  country               text,
  administrator         text,
  founded               text,
  official_website      text,
  accent_color          text,
  background_image_url  text,
  status                text not null default 'active' check (status in ('active', 'inactive')),
  sort_order            integer not null default 0,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table venues (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  city        text,
  country     text,
  capacity    text,
  image_url   text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table teams (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  short_name  text not null,
  logo_url    text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table players (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  full_name       text not null,
  batting_style   text,
  bowling_style   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table seasons (
  id                    uuid primary key default gen_random_uuid(),
  league_id             uuid not null references leagues(id) on delete cascade,
  slug                  text not null,
  label                 text not null,
  start_date            date,
  end_date              date,
  is_current            boolean not null default false,
  number_of_teams       integer,
  current_champion_id   uuid references teams(id),
  status                text not null default 'upcoming' check (status in ('upcoming', 'ongoing', 'completed')),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (league_id, slug)
);

create unique index idx_seasons_one_current_per_league
  on seasons (league_id) where is_current;

create table season_teams (
  season_id   uuid not null references seasons(id) on delete cascade,
  team_id     uuid not null references teams(id) on delete cascade,
  primary key (season_id, team_id)
);

create table season_squads (
  season_id         uuid not null references seasons(id) on delete cascade,
  team_id           uuid not null references teams(id) on delete cascade,
  player_id         uuid not null references players(id) on delete cascade,
  is_captain        boolean not null default false,
  is_wicketkeeper   boolean not null default false,
  primary key (season_id, team_id, player_id)
);

create index idx_season_squads_player on season_squads (season_id, player_id);

-- ============================================================================
-- 2. FIXTURES & RESULTS
-- ============================================================================

create table matches (
  id                    uuid primary key default gen_random_uuid(),
  league_id             uuid not null references leagues(id) on delete cascade,
  season_id             uuid not null references seasons(id) on delete cascade,
  venue_id              uuid references venues(id),
  team_a_id             uuid not null references teams(id),
  team_b_id             uuid not null references teams(id),
  match_number          text,
  stage                 text,
  match_date            date not null,
  match_time            time,
  format                text not null check (format in ('T20', 'ODI')),
  toss_winner_id        uuid references teams(id),
  toss_decision         text check (toss_decision in ('bat', 'field')),
  winner_id             uuid references teams(id),
  win_by_runs           integer,
  win_by_wickets        integer,
  result_type           text check (result_type in ('normal', 'tie', 'no_result', 'abandoned')),
  player_of_match_id    uuid references players(id),
  status                text not null default 'upcoming' check (status in ('upcoming', 'live', 'completed')),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  check (team_a_id <> team_b_id)
);

create index idx_matches_league_season on matches (league_id, season_id);
create index idx_matches_venue on matches (venue_id);
create index idx_matches_status on matches (season_id, status);

create table innings (
  id                    uuid primary key default gen_random_uuid(),
  match_id              uuid not null references matches(id) on delete cascade,
  innings_number        smallint not null check (innings_number in (1, 2)),
  batting_team_id       uuid not null references teams(id),
  bowling_team_id       uuid not null references teams(id),
  total_runs            integer not null default 0,
  total_wickets         integer not null default 0,
  total_balls           integer not null default 0,
  byes                  integer not null default 0,
  leg_byes              integer not null default 0,
  wides                 integer not null default 0,
  no_balls              integer not null default 0,
  penalty_runs          integer not null default 0,
  is_declared           boolean not null default false,
  total_overs_display   text generated always as (
    (total_balls / 6)::text || '.' || (total_balls % 6)::text
  ) stored,
  unique (match_id, innings_number)
);

create index idx_innings_match on innings (match_id);

create table innings_batting_entries (
  id                    uuid primary key default gen_random_uuid(),
  innings_id            uuid not null references innings(id) on delete cascade,
  player_id             uuid not null references players(id),
  batting_position      smallint not null,
  runs                  integer not null default 0,
  balls_faced           integer not null default 0,
  fours                 integer not null default 0,
  sixes                 integer not null default 0,
  is_not_out            boolean not null default false,
  dismissal_type        text check (dismissal_type in (
                            'bowled', 'caught', 'lbw', 'run_out', 'stumped',
                            'hit_wicket', 'retired_hurt', 'retired_out',
                            'obstructing_the_field', 'timed_out'
                          )),
  dismissal_bowler_id   uuid references players(id),
  dismissal_fielder_id  uuid references players(id),
  strike_rate           numeric(6,2) generated always as (
    case when balls_faced > 0 then round(runs * 100.0 / balls_faced, 2) else null end
  ) stored,
  unique (innings_id, player_id)
);

create index idx_batting_entries_player on innings_batting_entries (player_id);
create index idx_batting_entries_innings on innings_batting_entries (innings_id);

create table innings_bowling_entries (
  id              uuid primary key default gen_random_uuid(),
  innings_id      uuid not null references innings(id) on delete cascade,
  player_id       uuid not null references players(id),
  balls_bowled    integer not null default 0,
  maidens         integer not null default 0,
  runs_conceded   integer not null default 0,
  wickets         integer not null default 0,
  overs_display   text generated always as (
    (balls_bowled / 6)::text || '.' || (balls_bowled % 6)::text
  ) stored,
  economy         numeric(6,2) generated always as (
    case when balls_bowled > 0 then round(runs_conceded * 6.0 / balls_bowled, 2) else null end
  ) stored,
  unique (innings_id, player_id)
);

create index idx_bowling_entries_player on innings_bowling_entries (player_id);
create index idx_bowling_entries_innings on innings_bowling_entries (innings_id);

-- Partnership breakdown, entered alongside the batting card (standard on
-- most real scorecards: "1st wkt: 45(32), 2nd wkt: 78(51), ..."). This is
-- what makes highest_partnership in match_statistics below possible without
-- ball-by-ball data.
create table innings_partnerships (
  id              uuid primary key default gen_random_uuid(),
  innings_id      uuid not null references innings(id) on delete cascade,
  wicket_number   smallint not null,
  batter_a_id     uuid not null references players(id),
  batter_b_id     uuid not null references players(id),
  runs            integer not null default 0,
  balls           integer not null default 0,
  unique (innings_id, wicket_number)
);

create index idx_partnerships_innings on innings_partnerships (innings_id);

-- ============================================================================
-- 3. DERIVED TABLES — maintained by run_stats_service (section 5), never
--    written to directly by the app.
-- ============================================================================

create table season_points_table (
  season_id       uuid not null references seasons(id) on delete cascade,
  team_id         uuid not null references teams(id) on delete cascade,
  played          integer not null default 0,
  won             integer not null default 0,
  lost            integer not null default 0,
  tied            integer not null default 0,
  no_result       integer not null default 0,
  points          integer not null default 0,
  runs_scored     integer not null default 0,
  balls_faced     integer not null default 0,
  runs_conceded   integer not null default 0,
  balls_bowled    integer not null default 0,
  net_run_rate    numeric(6,3) not null default 0,
  position        integer,
  updated_at      timestamptz not null default now(),
  primary key (season_id, team_id)
);

create index idx_points_table_rank on season_points_table (season_id, points desc, net_run_rate desc);

-- --- Player batting: three tiers, same shape ------------------------------

create table player_season_batting_stats (
  season_id       uuid not null references seasons(id) on delete cascade,
  player_id       uuid not null references players(id) on delete cascade,
  team_id         uuid references teams(id),
  matches         integer not null default 0,
  innings         integer not null default 0,
  runs            integer not null default 0,
  balls_faced     integer not null default 0,
  fours           integer not null default 0,
  sixes           integer not null default 0,
  not_outs        integer not null default 0,
  high_score      integer not null default 0,
  fifties         integer not null default 0,
  hundreds        integer not null default 0,
  average         numeric(6,2),
  strike_rate     numeric(6,2),
  updated_at      timestamptz not null default now(),
  primary key (season_id, player_id)
);

create index idx_batting_stats_orange_cap on player_season_batting_stats (season_id, runs desc);
create index idx_batting_stats_sixes on player_season_batting_stats (season_id, sixes desc);
create index idx_batting_stats_fours on player_season_batting_stats (season_id, fours desc);
create index idx_batting_stats_sr on player_season_batting_stats (season_id, strike_rate desc);

create table player_league_batting_stats (
  league_id       uuid not null references leagues(id) on delete cascade,
  player_id       uuid not null references players(id) on delete cascade,
  matches         integer not null default 0,
  innings         integer not null default 0,
  runs            integer not null default 0,
  balls_faced     integer not null default 0,
  fours           integer not null default 0,
  sixes           integer not null default 0,
  not_outs        integer not null default 0,
  high_score      integer not null default 0,
  fifties         integer not null default 0,
  hundreds        integer not null default 0,
  average         numeric(6,2),
  strike_rate     numeric(6,2),
  updated_at      timestamptz not null default now(),
  primary key (league_id, player_id)
);

create table player_career_batting_stats (
  player_id       uuid primary key references players(id) on delete cascade,
  matches         integer not null default 0,
  innings         integer not null default 0,
  runs            integer not null default 0,
  balls_faced     integer not null default 0,
  fours           integer not null default 0,
  sixes           integer not null default 0,
  not_outs        integer not null default 0,
  high_score      integer not null default 0,
  fifties         integer not null default 0,
  hundreds        integer not null default 0,
  average         numeric(6,2),
  strike_rate     numeric(6,2),
  updated_at      timestamptz not null default now()
);

-- --- Player bowling: three tiers, same shape ------------------------------

create table player_season_bowling_stats (
  season_id             uuid not null references seasons(id) on delete cascade,
  player_id             uuid not null references players(id) on delete cascade,
  team_id               uuid references teams(id),
  matches               integer not null default 0,
  innings               integer not null default 0,
  balls_bowled          integer not null default 0,
  runs_conceded         integer not null default 0,
  wickets               integer not null default 0,
  best_bowling_wickets  integer,
  best_bowling_runs     integer,
  four_wicket_hauls     integer not null default 0,
  five_wicket_hauls     integer not null default 0,
  average               numeric(6,2),
  economy               numeric(6,2),
  updated_at            timestamptz not null default now(),
  primary key (season_id, player_id)
);

create index idx_bowling_stats_purple_cap on player_season_bowling_stats (season_id, wickets desc);
create index idx_bowling_stats_economy on player_season_bowling_stats (season_id, economy asc);

create table player_league_bowling_stats (
  league_id             uuid not null references leagues(id) on delete cascade,
  player_id             uuid not null references players(id) on delete cascade,
  matches               integer not null default 0,
  innings               integer not null default 0,
  balls_bowled          integer not null default 0,
  runs_conceded         integer not null default 0,
  wickets               integer not null default 0,
  best_bowling_wickets  integer,
  best_bowling_runs     integer,
  four_wicket_hauls     integer not null default 0,
  five_wicket_hauls     integer not null default 0,
  average               numeric(6,2),
  economy               numeric(6,2),
  updated_at            timestamptz not null default now(),
  primary key (league_id, player_id)
);

create table player_career_bowling_stats (
  player_id             uuid primary key references players(id) on delete cascade,
  matches               integer not null default 0,
  innings               integer not null default 0,
  balls_bowled          integer not null default 0,
  runs_conceded         integer not null default 0,
  wickets               integer not null default 0,
  best_bowling_wickets  integer,
  best_bowling_runs     integer,
  four_wicket_hauls     integer not null default 0,
  five_wicket_hauls     integer not null default 0,
  average               numeric(6,2),
  economy               numeric(6,2),
  updated_at            timestamptz not null default now()
);

-- --- Team / league / venue aggregate statistics ---------------------------

create table team_season_statistics (
  season_id               uuid not null references seasons(id) on delete cascade,
  team_id                 uuid not null references teams(id) on delete cascade,
  highest_total           integer,
  highest_total_match_id  uuid references matches(id),
  lowest_total            integer,
  lowest_total_match_id   uuid references matches(id),
  total_sixes             integer not null default 0,
  total_fours             integer not null default 0,
  total_wickets_taken     integer not null default 0,
  average_run_rate        numeric(6,2),
  average_economy         numeric(6,2),
  updated_at              timestamptz not null default now(),
  primary key (season_id, team_id)
);

create table league_season_statistics (
  season_id                           uuid primary key references seasons(id) on delete cascade,
  matches_played                      integer not null default 0,
  highest_total                       integer,
  highest_total_match_id              uuid references matches(id),
  highest_total_team_id               uuid references teams(id),
  lowest_total                        integer,
  lowest_total_match_id               uuid references matches(id),
  lowest_total_team_id                uuid references teams(id),
  total_sixes                         integer not null default 0,
  total_fours                         integer not null default 0,
  highest_individual_score            integer,
  highest_individual_score_player_id  uuid references players(id),
  highest_individual_score_match_id   uuid references matches(id),
  best_bowling_wickets                integer,
  best_bowling_runs                   integer,
  best_bowling_player_id              uuid references players(id),
  best_bowling_match_id               uuid references matches(id),
  updated_at                          timestamptz not null default now()
);

-- One row per venue, aggregated across every league/match played there —
-- powers /venues/{slug} directly.
create table venue_statistics (
  venue_id                  uuid primary key references venues(id) on delete cascade,
  matches_played            integer not null default 0,
  avg_first_innings_score   numeric(6,2),
  avg_second_innings_score  numeric(6,2),
  highest_total             integer,
  highest_total_match_id    uuid references matches(id),
  lowest_total              integer,
  lowest_total_match_id     uuid references matches(id),
  toss_win_pct              numeric(5,3),
  bat_first_win_pct         numeric(5,3),
  chase_win_pct             numeric(5,3),
  updated_at                timestamptz not null default now()
);

-- --- Typed records — one current holder per (scope, record_type), replaced
--     when broken. Split by entity so the /records page queries a narrow,
--     purpose-built table instead of filtering a generic EAV blob.
--     Milestone COUNTS (career centuries, 5-wicket hauls) already live as
--     columns on the stats tables above — these four tables are for true
--     "record held by X" facts only.

create table batting_records (
  id             uuid primary key default gen_random_uuid(),
  season_id      uuid not null references seasons(id) on delete cascade,
  record_type    text not null,  -- 'highest_individual_score' | 'most_sixes_innings' | 'most_fours_innings' | ...
  player_id      uuid references players(id),
  team_id        uuid references teams(id),
  match_id       uuid references matches(id),
  value_numeric  numeric not null,
  value_display  text,
  achieved_on    date,
  updated_at     timestamptz not null default now(),
  unique (season_id, record_type)
);

create table bowling_records (
  id             uuid primary key default gen_random_uuid(),
  season_id      uuid not null references seasons(id) on delete cascade,
  record_type    text not null,  -- 'best_bowling_figures' | 'best_economy_innings' | ...
  player_id      uuid references players(id),
  team_id        uuid references teams(id),
  match_id       uuid references matches(id),
  value_numeric  numeric not null,
  value_display  text,
  achieved_on    date,
  updated_at     timestamptz not null default now(),
  unique (season_id, record_type)
);

create table team_records (
  id             uuid primary key default gen_random_uuid(),
  season_id      uuid not null references seasons(id) on delete cascade,
  record_type    text not null,  -- 'highest_team_total' | 'lowest_team_total' | 'biggest_win_by_runs' | 'biggest_win_by_wickets' | ...
  team_id        uuid references teams(id),
  match_id       uuid references matches(id),
  value_numeric  numeric not null,
  value_display  text,
  achieved_on    date,
  updated_at     timestamptz not null default now(),
  unique (season_id, record_type)
);

-- Venue records are NOT season-scoped (the /venues/{slug} page is global),
-- so this keys off venue_id, spanning every league ever played there.
create table venue_records (
  id             uuid primary key default gen_random_uuid(),
  venue_id       uuid not null references venues(id) on delete cascade,
  record_type    text not null,  -- 'highest_total_at_venue' | 'lowest_total_at_venue' | ...
  player_id      uuid references players(id),
  team_id        uuid references teams(id),
  match_id       uuid references matches(id),
  value_numeric  numeric not null,
  value_display  text,
  achieved_on    date,
  updated_at     timestamptz not null default now(),
  unique (venue_id, record_type)
);

-- Per-match summary — powers the match page without recomputing on every
-- view. NOTE on scope: only fields derivable from scorecard-level entries
-- are included. Powerplay score, death-overs score, and dot-ball counts are
-- deliberately NOT here — they need over-by-over (or ball-by-ball) data,
-- which this schema does not capture. If you later add an over-by-over
-- entry table, extend this table and refresh_match_statistics() to match;
-- don't fake those numbers from aggregate data.
create table match_statistics (
  match_id                          uuid primary key references matches(id) on delete cascade,
  innings_1_run_rate                numeric(5,2),
  innings_2_run_rate                numeric(5,2),
  innings_1_extras                  integer,
  innings_2_extras                  integer,
  innings_1_fours                   integer,
  innings_1_sixes                   integer,
  innings_2_fours                   integer,
  innings_2_sixes                   integer,
  highest_partnership_runs          integer,
  highest_partnership_balls         integer,
  highest_partnership_wicket        smallint,
  highest_partnership_batter_a_id   uuid references players(id),
  highest_partnership_batter_b_id   uuid references players(id),
  updated_at                        timestamptz not null default now()
);

-- Audit log for run_stats_service invocations — one row per orchestration
-- run, so "Purple Cap is wrong" has a direct answer: did the job run for
-- this match, did it fail, how long did it take.
create table stats_jobs (
  id             uuid primary key default gen_random_uuid(),
  match_id       uuid not null references matches(id) on delete cascade,
  started_at     timestamptz not null default now(),
  completed_at   timestamptz,
  status         text not null default 'running' check (status in ('running', 'completed', 'failed')),
  error_message  text,
  duration_ms    integer,
  created_at     timestamptz not null default now()
);

create index idx_stats_jobs_match on stats_jobs (match_id, started_at desc);
create index idx_stats_jobs_status on stats_jobs (status) where status = 'failed';

-- ============================================================================
-- 4. EDITORIAL (manual entry)
-- ============================================================================

create table news_articles (
  id                uuid primary key default gen_random_uuid(),
  league_id         uuid references leagues(id) on delete cascade,
  season_id         uuid references seasons(id) on delete set null,
  slug              text not null unique,
  title             text not null,
  summary           text,
  cover_image_url   text,
  category          text,
  author            text,
  body              text,
  status            text not null default 'draft' check (status in ('draft', 'published')),
  published_at      timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index idx_news_published on news_articles (league_id, season_id) where status = 'published';

-- ============================================================================
-- 5. STATS SERVICE — plain callable functions, no triggers.
--    App flow: insert innings + batting/bowling entries, then:
--      select run_stats_service('<match-uuid>');
--    Each refresh_* function fully recomputes ONE derived row from source
--    data (never incremental deltas), so re-running after a scorecard
--    correction is always safe and idempotent.
-- ============================================================================

-- ---- Player batting: season / league / career ----------------------------

create or replace function refresh_player_batting_stats(p_season_id uuid, p_player_id uuid)
returns void language plpgsql as $$
begin
  insert into player_season_batting_stats (
    season_id, player_id, team_id, matches, innings, runs, balls_faced,
    fours, sixes, not_outs, high_score, fifties, hundreds, average, strike_rate, updated_at
  )
  select
    p_season_id, p_player_id,
    (select team_id from season_squads where season_id = p_season_id and player_id = p_player_id limit 1),
    count(distinct m.id), count(*),
    coalesce(sum(be.runs), 0), coalesce(sum(be.balls_faced), 0),
    coalesce(sum(be.fours), 0), coalesce(sum(be.sixes), 0),
    count(*) filter (where be.is_not_out),
    coalesce(max(be.runs), 0),
    count(*) filter (where be.runs between 50 and 99),
    count(*) filter (where be.runs >= 100),
    case when (count(*) - count(*) filter (where be.is_not_out)) > 0
      then round(sum(be.runs)::numeric / (count(*) - count(*) filter (where be.is_not_out)), 2) else null end,
    case when sum(be.balls_faced) > 0
      then round(sum(be.runs)::numeric * 100 / sum(be.balls_faced), 2) else null end,
    now()
  from innings_batting_entries be
  join innings i on i.id = be.innings_id
  join matches m on m.id = i.match_id
  where m.season_id = p_season_id and be.player_id = p_player_id and m.status = 'completed'
  group by 1, 2
  on conflict (season_id, player_id) do update set
    team_id = excluded.team_id, matches = excluded.matches, innings = excluded.innings,
    runs = excluded.runs, balls_faced = excluded.balls_faced, fours = excluded.fours, sixes = excluded.sixes,
    not_outs = excluded.not_outs, high_score = excluded.high_score, fifties = excluded.fifties,
    hundreds = excluded.hundreds, average = excluded.average, strike_rate = excluded.strike_rate, updated_at = now();

  delete from player_season_batting_stats
  where season_id = p_season_id and player_id = p_player_id
    and not exists (
      select 1 from innings_batting_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
      where m.season_id = p_season_id and be.player_id = p_player_id and m.status = 'completed'
    );
end;
$$;

create or replace function refresh_player_league_batting_stats(p_league_id uuid, p_player_id uuid)
returns void language plpgsql as $$
begin
  insert into player_league_batting_stats (
    league_id, player_id, matches, innings, runs, balls_faced,
    fours, sixes, not_outs, high_score, fifties, hundreds, average, strike_rate, updated_at
  )
  select
    p_league_id, p_player_id,
    count(distinct m.id), count(*),
    coalesce(sum(be.runs), 0), coalesce(sum(be.balls_faced), 0),
    coalesce(sum(be.fours), 0), coalesce(sum(be.sixes), 0),
    count(*) filter (where be.is_not_out),
    coalesce(max(be.runs), 0),
    count(*) filter (where be.runs between 50 and 99),
    count(*) filter (where be.runs >= 100),
    case when (count(*) - count(*) filter (where be.is_not_out)) > 0
      then round(sum(be.runs)::numeric / (count(*) - count(*) filter (where be.is_not_out)), 2) else null end,
    case when sum(be.balls_faced) > 0
      then round(sum(be.runs)::numeric * 100 / sum(be.balls_faced), 2) else null end,
    now()
  from innings_batting_entries be
  join innings i on i.id = be.innings_id
  join matches m on m.id = i.match_id
  where m.league_id = p_league_id and be.player_id = p_player_id and m.status = 'completed'
  group by 1, 2
  on conflict (league_id, player_id) do update set
    matches = excluded.matches, innings = excluded.innings,
    runs = excluded.runs, balls_faced = excluded.balls_faced, fours = excluded.fours, sixes = excluded.sixes,
    not_outs = excluded.not_outs, high_score = excluded.high_score, fifties = excluded.fifties,
    hundreds = excluded.hundreds, average = excluded.average, strike_rate = excluded.strike_rate, updated_at = now();

  delete from player_league_batting_stats
  where league_id = p_league_id and player_id = p_player_id
    and not exists (
      select 1 from innings_batting_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
      where m.league_id = p_league_id and be.player_id = p_player_id and m.status = 'completed'
    );
end;
$$;

create or replace function refresh_player_career_batting_stats(p_player_id uuid)
returns void language plpgsql as $$
begin
  insert into player_career_batting_stats (
    player_id, matches, innings, runs, balls_faced,
    fours, sixes, not_outs, high_score, fifties, hundreds, average, strike_rate, updated_at
  )
  select
    p_player_id,
    count(distinct m.id), count(*),
    coalesce(sum(be.runs), 0), coalesce(sum(be.balls_faced), 0),
    coalesce(sum(be.fours), 0), coalesce(sum(be.sixes), 0),
    count(*) filter (where be.is_not_out),
    coalesce(max(be.runs), 0),
    count(*) filter (where be.runs between 50 and 99),
    count(*) filter (where be.runs >= 100),
    case when (count(*) - count(*) filter (where be.is_not_out)) > 0
      then round(sum(be.runs)::numeric / (count(*) - count(*) filter (where be.is_not_out)), 2) else null end,
    case when sum(be.balls_faced) > 0
      then round(sum(be.runs)::numeric * 100 / sum(be.balls_faced), 2) else null end,
    now()
  from innings_batting_entries be
  join innings i on i.id = be.innings_id
  join matches m on m.id = i.match_id
  where be.player_id = p_player_id and m.status = 'completed'
  group by 1
  on conflict (player_id) do update set
    matches = excluded.matches, innings = excluded.innings,
    runs = excluded.runs, balls_faced = excluded.balls_faced, fours = excluded.fours, sixes = excluded.sixes,
    not_outs = excluded.not_outs, high_score = excluded.high_score, fifties = excluded.fifties,
    hundreds = excluded.hundreds, average = excluded.average, strike_rate = excluded.strike_rate, updated_at = now();
end;
$$;

-- ---- Player bowling: season / league / career -----------------------------

create or replace function refresh_player_bowling_stats(p_season_id uuid, p_player_id uuid)
returns void language plpgsql as $$
declare v_best_wkts integer; v_best_runs integer;
begin
  select be.wickets, be.runs_conceded into v_best_wkts, v_best_runs
  from innings_bowling_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where m.season_id = p_season_id and be.player_id = p_player_id and m.status = 'completed'
  order by be.wickets desc, be.runs_conceded asc limit 1;

  insert into player_season_bowling_stats (
    season_id, player_id, team_id, matches, innings, balls_bowled, runs_conceded, wickets,
    best_bowling_wickets, best_bowling_runs, four_wicket_hauls, five_wicket_hauls, average, economy, updated_at
  )
  select
    p_season_id, p_player_id,
    (select team_id from season_squads where season_id = p_season_id and player_id = p_player_id limit 1),
    count(distinct m.id), count(*),
    coalesce(sum(be.balls_bowled), 0), coalesce(sum(be.runs_conceded), 0), coalesce(sum(be.wickets), 0),
    v_best_wkts, v_best_runs,
    count(*) filter (where be.wickets = 4), count(*) filter (where be.wickets >= 5),
    case when sum(be.wickets) > 0 then round(sum(be.runs_conceded)::numeric / sum(be.wickets), 2) else null end,
    case when sum(be.balls_bowled) > 0 then round(sum(be.runs_conceded)::numeric * 6 / sum(be.balls_bowled), 2) else null end,
    now()
  from innings_bowling_entries be
  join innings i on i.id = be.innings_id
  join matches m on m.id = i.match_id
  where m.season_id = p_season_id and be.player_id = p_player_id and m.status = 'completed'
  group by 1, 2
  on conflict (season_id, player_id) do update set
    team_id = excluded.team_id, matches = excluded.matches, innings = excluded.innings,
    balls_bowled = excluded.balls_bowled, runs_conceded = excluded.runs_conceded, wickets = excluded.wickets,
    best_bowling_wickets = excluded.best_bowling_wickets, best_bowling_runs = excluded.best_bowling_runs,
    four_wicket_hauls = excluded.four_wicket_hauls, five_wicket_hauls = excluded.five_wicket_hauls,
    average = excluded.average, economy = excluded.economy, updated_at = now();

  delete from player_season_bowling_stats
  where season_id = p_season_id and player_id = p_player_id
    and not exists (
      select 1 from innings_bowling_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
      where m.season_id = p_season_id and be.player_id = p_player_id and m.status = 'completed'
    );
end;
$$;

create or replace function refresh_player_league_bowling_stats(p_league_id uuid, p_player_id uuid)
returns void language plpgsql as $$
declare v_best_wkts integer; v_best_runs integer;
begin
  select be.wickets, be.runs_conceded into v_best_wkts, v_best_runs
  from innings_bowling_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where m.league_id = p_league_id and be.player_id = p_player_id and m.status = 'completed'
  order by be.wickets desc, be.runs_conceded asc limit 1;

  insert into player_league_bowling_stats (
    league_id, player_id, matches, innings, balls_bowled, runs_conceded, wickets,
    best_bowling_wickets, best_bowling_runs, four_wicket_hauls, five_wicket_hauls, average, economy, updated_at
  )
  select
    p_league_id, p_player_id,
    count(distinct m.id), count(*),
    coalesce(sum(be.balls_bowled), 0), coalesce(sum(be.runs_conceded), 0), coalesce(sum(be.wickets), 0),
    v_best_wkts, v_best_runs,
    count(*) filter (where be.wickets = 4), count(*) filter (where be.wickets >= 5),
    case when sum(be.wickets) > 0 then round(sum(be.runs_conceded)::numeric / sum(be.wickets), 2) else null end,
    case when sum(be.balls_bowled) > 0 then round(sum(be.runs_conceded)::numeric * 6 / sum(be.balls_bowled), 2) else null end,
    now()
  from innings_bowling_entries be
  join innings i on i.id = be.innings_id
  join matches m on m.id = i.match_id
  where m.league_id = p_league_id and be.player_id = p_player_id and m.status = 'completed'
  group by 1, 2
  on conflict (league_id, player_id) do update set
    matches = excluded.matches, innings = excluded.innings,
    balls_bowled = excluded.balls_bowled, runs_conceded = excluded.runs_conceded, wickets = excluded.wickets,
    best_bowling_wickets = excluded.best_bowling_wickets, best_bowling_runs = excluded.best_bowling_runs,
    four_wicket_hauls = excluded.four_wicket_hauls, five_wicket_hauls = excluded.five_wicket_hauls,
    average = excluded.average, economy = excluded.economy, updated_at = now();

  delete from player_league_bowling_stats
  where league_id = p_league_id and player_id = p_player_id
    and not exists (
      select 1 from innings_bowling_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
      where m.league_id = p_league_id and be.player_id = p_player_id and m.status = 'completed'
    );
end;
$$;

create or replace function refresh_player_career_bowling_stats(p_player_id uuid)
returns void language plpgsql as $$
declare v_best_wkts integer; v_best_runs integer;
begin
  select be.wickets, be.runs_conceded into v_best_wkts, v_best_runs
  from innings_bowling_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where be.player_id = p_player_id and m.status = 'completed'
  order by be.wickets desc, be.runs_conceded asc limit 1;

  insert into player_career_bowling_stats (
    player_id, matches, innings, balls_bowled, runs_conceded, wickets,
    best_bowling_wickets, best_bowling_runs, four_wicket_hauls, five_wicket_hauls, average, economy, updated_at
  )
  select
    p_player_id,
    count(distinct m.id), count(*),
    coalesce(sum(be.balls_bowled), 0), coalesce(sum(be.runs_conceded), 0), coalesce(sum(be.wickets), 0),
    v_best_wkts, v_best_runs,
    count(*) filter (where be.wickets = 4), count(*) filter (where be.wickets >= 5),
    case when sum(be.wickets) > 0 then round(sum(be.runs_conceded)::numeric / sum(be.wickets), 2) else null end,
    case when sum(be.balls_bowled) > 0 then round(sum(be.runs_conceded)::numeric * 6 / sum(be.balls_bowled), 2) else null end,
    now()
  from innings_bowling_entries be
  join innings i on i.id = be.innings_id
  join matches m on m.id = i.match_id
  where be.player_id = p_player_id and m.status = 'completed'
  group by 1
  on conflict (player_id) do update set
    matches = excluded.matches, innings = excluded.innings,
    balls_bowled = excluded.balls_bowled, runs_conceded = excluded.runs_conceded, wickets = excluded.wickets,
    best_bowling_wickets = excluded.best_bowling_wickets, best_bowling_runs = excluded.best_bowling_runs,
    four_wicket_hauls = excluded.four_wicket_hauls, five_wicket_hauls = excluded.five_wicket_hauls,
    average = excluded.average, economy = excluded.economy, updated_at = now();
end;
$$;

-- ---- Points table (standard T20/ODI scoring: win=2, tie/no-result=1) -----

create or replace function refresh_team_points(p_season_id uuid, p_team_id uuid)
returns void language plpgsql as $$
declare
  v_played int; v_won int; v_lost int; v_tied int; v_nr int; v_points int;
  v_runs_scored int; v_balls_faced int; v_runs_conceded int; v_balls_bowled int; v_nrr numeric;
begin
  select
    count(*), count(*) filter (where m.winner_id = p_team_id),
    count(*) filter (where m.result_type = 'normal' and m.winner_id is not null and m.winner_id <> p_team_id),
    count(*) filter (where m.result_type = 'tie'), count(*) filter (where m.result_type = 'no_result')
  into v_played, v_won, v_lost, v_tied, v_nr
  from matches m
  where m.season_id = p_season_id and m.status = 'completed' and (m.team_a_id = p_team_id or m.team_b_id = p_team_id);

  select coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0)
  into v_runs_scored, v_balls_faced
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.batting_team_id = p_team_id;

  select coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0)
  into v_runs_conceded, v_balls_bowled
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.bowling_team_id = p_team_id;

  v_nrr := (case when v_balls_faced > 0 then v_runs_scored::numeric * 6 / v_balls_faced else 0 end)
         - (case when v_balls_bowled > 0 then v_runs_conceded::numeric * 6 / v_balls_bowled else 0 end);
  v_points := v_won * 2 + v_tied * 1 + v_nr * 1;

  if v_played = 0 then
    delete from season_points_table where season_id = p_season_id and team_id = p_team_id;
  else
    insert into season_points_table (
      season_id, team_id, played, won, lost, tied, no_result, points,
      runs_scored, balls_faced, runs_conceded, balls_bowled, net_run_rate, updated_at
    ) values (
      p_season_id, p_team_id, v_played, v_won, v_lost, v_tied, v_nr, v_points,
      v_runs_scored, v_balls_faced, v_runs_conceded, v_balls_bowled, round(v_nrr, 3), now()
    )
    on conflict (season_id, team_id) do update set
      played = excluded.played, won = excluded.won, lost = excluded.lost, tied = excluded.tied,
      no_result = excluded.no_result, points = excluded.points,
      runs_scored = excluded.runs_scored, balls_faced = excluded.balls_faced,
      runs_conceded = excluded.runs_conceded, balls_bowled = excluded.balls_bowled,
      net_run_rate = excluded.net_run_rate, updated_at = now();
  end if;

  update season_points_table spt set position = ranked.rn
  from (
    select team_id, row_number() over (order by points desc, net_run_rate desc) as rn
    from season_points_table where season_id = p_season_id
  ) ranked
  where spt.season_id = p_season_id and spt.team_id = ranked.team_id;
end;
$$;

-- ---- Team / league / venue statistics -------------------------------------

create or replace function refresh_team_season_statistics(p_season_id uuid, p_team_id uuid)
returns void language plpgsql as $$
declare
  v_highest int; v_highest_match uuid; v_lowest int; v_lowest_match uuid;
  v_sixes int; v_fours int; v_wickets int;
  v_runs_scored int; v_balls_faced int; v_runs_conceded int; v_balls_bowled int;
  v_run_rate numeric; v_economy numeric; v_has_data boolean;
begin
  select i.total_runs, m.id into v_highest, v_highest_match
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.batting_team_id = p_team_id
  order by i.total_runs desc limit 1;

  select i.total_runs, m.id into v_lowest, v_lowest_match
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.batting_team_id = p_team_id
  order by i.total_runs asc limit 1;

  select coalesce(sum(be.sixes), 0), coalesce(sum(be.fours), 0) into v_sixes, v_fours
  from innings_batting_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.batting_team_id = p_team_id;

  select coalesce(sum(bo.wickets), 0) into v_wickets
  from innings_bowling_entries bo join innings i on i.id = bo.innings_id join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.bowling_team_id = p_team_id;

  select coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0) into v_runs_scored, v_balls_faced
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.batting_team_id = p_team_id;

  select coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0) into v_runs_conceded, v_balls_bowled
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed' and i.bowling_team_id = p_team_id;

  v_run_rate := case when v_balls_faced > 0 then round(v_runs_scored::numeric * 6 / v_balls_faced, 2) else null end;
  v_economy := case when v_balls_bowled > 0 then round(v_runs_conceded::numeric * 6 / v_balls_bowled, 2) else null end;

  select exists(
    select 1 from matches where season_id = p_season_id and status = 'completed' and (team_a_id = p_team_id or team_b_id = p_team_id)
  ) into v_has_data;

  if not v_has_data then
    delete from team_season_statistics where season_id = p_season_id and team_id = p_team_id;
  else
    insert into team_season_statistics (
      season_id, team_id, highest_total, highest_total_match_id, lowest_total, lowest_total_match_id,
      total_sixes, total_fours, total_wickets_taken, average_run_rate, average_economy, updated_at
    ) values (
      p_season_id, p_team_id, v_highest, v_highest_match, v_lowest, v_lowest_match,
      v_sixes, v_fours, v_wickets, v_run_rate, v_economy, now()
    )
    on conflict (season_id, team_id) do update set
      highest_total = excluded.highest_total, highest_total_match_id = excluded.highest_total_match_id,
      lowest_total = excluded.lowest_total, lowest_total_match_id = excluded.lowest_total_match_id,
      total_sixes = excluded.total_sixes, total_fours = excluded.total_fours,
      total_wickets_taken = excluded.total_wickets_taken,
      average_run_rate = excluded.average_run_rate, average_economy = excluded.average_economy, updated_at = now();
  end if;
end;
$$;

create or replace function refresh_league_season_statistics(p_season_id uuid)
returns void language plpgsql as $$
declare
  v_matches int;
  v_highest int; v_highest_match uuid; v_highest_team uuid;
  v_lowest int; v_lowest_match uuid; v_lowest_team uuid;
  v_sixes int; v_fours int;
  v_top_score int; v_top_score_player uuid; v_top_score_match uuid;
  v_best_wkts int; v_best_runs int; v_best_bowler uuid; v_best_bowl_match uuid;
begin
  select count(*) into v_matches from matches where season_id = p_season_id and status = 'completed';

  select i.total_runs, m.id, i.batting_team_id into v_highest, v_highest_match, v_highest_team
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed'
  order by i.total_runs desc limit 1;

  select i.total_runs, m.id, i.batting_team_id into v_lowest, v_lowest_match, v_lowest_team
  from innings i join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed'
  order by i.total_runs asc limit 1;

  select coalesce(sum(be.sixes), 0), coalesce(sum(be.fours), 0) into v_sixes, v_fours
  from innings_batting_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed';

  select be.runs, be.player_id, m.id into v_top_score, v_top_score_player, v_top_score_match
  from innings_batting_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed'
  order by be.runs desc limit 1;

  select bo.wickets, bo.runs_conceded, bo.player_id, m.id into v_best_wkts, v_best_runs, v_best_bowler, v_best_bowl_match
  from innings_bowling_entries bo join innings i on i.id = bo.innings_id join matches m on m.id = i.match_id
  where m.season_id = p_season_id and m.status = 'completed'
  order by bo.wickets desc, bo.runs_conceded asc limit 1;

  if v_matches = 0 then
    delete from league_season_statistics where season_id = p_season_id;
  else
    insert into league_season_statistics (
      season_id, matches_played, highest_total, highest_total_match_id, highest_total_team_id,
      lowest_total, lowest_total_match_id, lowest_total_team_id, total_sixes, total_fours,
      highest_individual_score, highest_individual_score_player_id, highest_individual_score_match_id,
      best_bowling_wickets, best_bowling_runs, best_bowling_player_id, best_bowling_match_id, updated_at
    ) values (
      p_season_id, v_matches, v_highest, v_highest_match, v_highest_team,
      v_lowest, v_lowest_match, v_lowest_team, v_sixes, v_fours,
      v_top_score, v_top_score_player, v_top_score_match,
      v_best_wkts, v_best_runs, v_best_bowler, v_best_bowl_match, now()
    )
    on conflict (season_id) do update set
      matches_played = excluded.matches_played,
      highest_total = excluded.highest_total, highest_total_match_id = excluded.highest_total_match_id, highest_total_team_id = excluded.highest_total_team_id,
      lowest_total = excluded.lowest_total, lowest_total_match_id = excluded.lowest_total_match_id, lowest_total_team_id = excluded.lowest_total_team_id,
      total_sixes = excluded.total_sixes, total_fours = excluded.total_fours,
      highest_individual_score = excluded.highest_individual_score, highest_individual_score_player_id = excluded.highest_individual_score_player_id, highest_individual_score_match_id = excluded.highest_individual_score_match_id,
      best_bowling_wickets = excluded.best_bowling_wickets, best_bowling_runs = excluded.best_bowling_runs, best_bowling_player_id = excluded.best_bowling_player_id, best_bowling_match_id = excluded.best_bowling_match_id,
      updated_at = now();
  end if;
end;
$$;

create or replace function refresh_venue_statistics(p_venue_id uuid)
returns void language plpgsql as $$
declare
  v_matches int; v_avg_first numeric; v_avg_second numeric;
  v_highest int; v_highest_match uuid; v_lowest int; v_lowest_match uuid;
  v_decided int; v_toss_win_pct numeric; v_bat_first_win_pct numeric; v_chase_win_pct numeric;
begin
  select count(*) into v_matches from matches where venue_id = p_venue_id and status = 'completed';

  select avg(i.total_runs) into v_avg_first
  from innings i join matches m on m.id = i.match_id
  where m.venue_id = p_venue_id and m.status = 'completed' and i.innings_number = 1;

  select avg(i.total_runs) into v_avg_second
  from innings i join matches m on m.id = i.match_id
  where m.venue_id = p_venue_id and m.status = 'completed' and i.innings_number = 2;

  select i.total_runs, m.id into v_highest, v_highest_match
  from innings i join matches m on m.id = i.match_id
  where m.venue_id = p_venue_id and m.status = 'completed'
  order by i.total_runs desc limit 1;

  select i.total_runs, m.id into v_lowest, v_lowest_match
  from innings i join matches m on m.id = i.match_id
  where m.venue_id = p_venue_id and m.status = 'completed'
  order by i.total_runs asc limit 1;

  select count(*) into v_decided from matches where venue_id = p_venue_id and status = 'completed' and winner_id is not null;

  select case when v_decided > 0 then round(count(*) filter (where toss_winner_id = winner_id)::numeric / v_decided, 3) else null end
  into v_toss_win_pct
  from matches where venue_id = p_venue_id and status = 'completed' and winner_id is not null;

  select case when v_decided > 0 then round(count(*) filter (where m.winner_id = i1.batting_team_id)::numeric / v_decided, 3) else null end
  into v_bat_first_win_pct
  from matches m join innings i1 on i1.match_id = m.id and i1.innings_number = 1
  where m.venue_id = p_venue_id and m.status = 'completed' and m.winner_id is not null;

  v_chase_win_pct := case when v_bat_first_win_pct is not null then round(1 - v_bat_first_win_pct, 3) else null end;

  if v_matches = 0 then
    delete from venue_statistics where venue_id = p_venue_id;
  else
    insert into venue_statistics (
      venue_id, matches_played, avg_first_innings_score, avg_second_innings_score,
      highest_total, highest_total_match_id, lowest_total, lowest_total_match_id,
      toss_win_pct, bat_first_win_pct, chase_win_pct, updated_at
    ) values (
      p_venue_id, v_matches, round(v_avg_first, 2), round(v_avg_second, 2),
      v_highest, v_highest_match, v_lowest, v_lowest_match,
      v_toss_win_pct, v_bat_first_win_pct, v_chase_win_pct, now()
    )
    on conflict (venue_id) do update set
      matches_played = excluded.matches_played,
      avg_first_innings_score = excluded.avg_first_innings_score, avg_second_innings_score = excluded.avg_second_innings_score,
      highest_total = excluded.highest_total, highest_total_match_id = excluded.highest_total_match_id,
      lowest_total = excluded.lowest_total, lowest_total_match_id = excluded.lowest_total_match_id,
      toss_win_pct = excluded.toss_win_pct, bat_first_win_pct = excluded.bat_first_win_pct,
      chase_win_pct = excluded.chase_win_pct, updated_at = now();
  end if;
end;
$$;

-- ---- Records: upsert-if-better for this match's contribution --------------
-- Pattern shown fully for 2 record types per table; add more record_type
-- blocks the same way — each is one insert...on conflict...where statement,
-- no schema change required.

create or replace function refresh_match_records(p_match_id uuid)
returns void language plpgsql as $$
declare v_season_id uuid; v_venue_id uuid;
begin
  select season_id, venue_id into v_season_id, v_venue_id from matches where id = p_match_id;

  -- batting: highest individual score
  insert into batting_records (season_id, record_type, player_id, team_id, match_id, value_numeric, value_display, achieved_on)
  select v_season_id, 'highest_individual_score', be.player_id, i.batting_team_id, m.id, be.runs, be.runs::text, m.match_date
  from innings_batting_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where i.match_id = p_match_id order by be.runs desc limit 1
  on conflict (season_id, record_type) do update
    set player_id = excluded.player_id, team_id = excluded.team_id, match_id = excluded.match_id,
        value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
    where excluded.value_numeric > batting_records.value_numeric;

  -- batting: most sixes in an innings
  insert into batting_records (season_id, record_type, player_id, team_id, match_id, value_numeric, value_display, achieved_on)
  select v_season_id, 'most_sixes_innings', be.player_id, i.batting_team_id, m.id, be.sixes, be.sixes::text, m.match_date
  from innings_batting_entries be join innings i on i.id = be.innings_id join matches m on m.id = i.match_id
  where i.match_id = p_match_id order by be.sixes desc limit 1
  on conflict (season_id, record_type) do update
    set player_id = excluded.player_id, team_id = excluded.team_id, match_id = excluded.match_id,
        value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
    where excluded.value_numeric > batting_records.value_numeric;

  -- bowling: best figures (wickets desc, runs asc — value_numeric = wickets, display = "W/R")
  insert into bowling_records (season_id, record_type, player_id, team_id, match_id, value_numeric, value_display, achieved_on)
  select v_season_id, 'best_bowling_figures', bo.player_id, i.bowling_team_id, m.id, bo.wickets,
         bo.wickets::text || '/' || bo.runs_conceded::text, m.match_date
  from innings_bowling_entries bo join innings i on i.id = bo.innings_id join matches m on m.id = i.match_id
  where i.match_id = p_match_id order by bo.wickets desc, bo.runs_conceded asc limit 1
  on conflict (season_id, record_type) do update
    set player_id = excluded.player_id, team_id = excluded.team_id, match_id = excluded.match_id,
        value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
    where excluded.value_numeric > bowling_records.value_numeric;

  -- bowling: best economy (min 2 overs bowled, to exclude single-over anomalies)
  insert into bowling_records (season_id, record_type, player_id, team_id, match_id, value_numeric, value_display, achieved_on)
  select v_season_id, 'best_economy_innings', bo.player_id, i.bowling_team_id, m.id, bo.economy, bo.economy::text, m.match_date
  from innings_bowling_entries bo join innings i on i.id = bo.innings_id join matches m on m.id = i.match_id
  where i.match_id = p_match_id and bo.balls_bowled >= 12
  order by bo.economy asc limit 1
  on conflict (season_id, record_type) do update
    set player_id = excluded.player_id, team_id = excluded.team_id, match_id = excluded.match_id,
        value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
    where excluded.value_numeric < bowling_records.value_numeric;

  -- team: highest total (either innings of this match)
  insert into team_records (season_id, record_type, team_id, match_id, value_numeric, value_display, achieved_on)
  select v_season_id, 'highest_team_total', i.batting_team_id, m.id, i.total_runs, i.total_runs::text || '/' || i.total_wickets::text, m.match_date
  from innings i join matches m on m.id = i.match_id
  where i.match_id = p_match_id order by i.total_runs desc limit 1
  on conflict (season_id, record_type) do update
    set team_id = excluded.team_id, match_id = excluded.match_id,
        value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
    where excluded.value_numeric > team_records.value_numeric;

  -- team: biggest win by runs (only applicable when the match had a runs-margin result)
  insert into team_records (season_id, record_type, team_id, match_id, value_numeric, value_display, achieved_on)
  select v_season_id, 'biggest_win_by_runs', m.winner_id, m.id, m.win_by_runs, m.win_by_runs::text || ' runs', m.match_date
  from matches m
  where m.id = p_match_id and m.win_by_runs is not null
  on conflict (season_id, record_type) do update
    set team_id = excluded.team_id, match_id = excluded.match_id,
        value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
    where excluded.value_numeric > team_records.value_numeric;

  -- venue: highest / lowest total ever recorded there (across all leagues)
  if v_venue_id is not null then
    insert into venue_records (venue_id, record_type, team_id, match_id, value_numeric, value_display, achieved_on)
    select v_venue_id, 'highest_total_at_venue', i.batting_team_id, m.id, i.total_runs, i.total_runs::text || '/' || i.total_wickets::text, m.match_date
    from innings i join matches m on m.id = i.match_id
    where i.match_id = p_match_id order by i.total_runs desc limit 1
    on conflict (venue_id, record_type) do update
      set team_id = excluded.team_id, match_id = excluded.match_id,
          value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
      where excluded.value_numeric > venue_records.value_numeric;

    insert into venue_records (venue_id, record_type, team_id, match_id, value_numeric, value_display, achieved_on)
    select v_venue_id, 'lowest_total_at_venue', i.batting_team_id, m.id, i.total_runs, i.total_runs::text || '/' || i.total_wickets::text, m.match_date
    from innings i join matches m on m.id = i.match_id
    where i.match_id = p_match_id order by i.total_runs asc limit 1
    on conflict (venue_id, record_type) do update
      set team_id = excluded.team_id, match_id = excluded.match_id,
          value_numeric = excluded.value_numeric, value_display = excluded.value_display, achieved_on = excluded.achieved_on
      where excluded.value_numeric < venue_records.value_numeric;
  end if;
end;
$$;

-- ---- Match-level summary (run rate, extras, boundaries, best partnership) --

create or replace function refresh_match_statistics(p_match_id uuid)
returns void language plpgsql as $$
declare
  v_i1_runs int; v_i1_balls int; v_i1_extras int;
  v_i2_runs int; v_i2_balls int; v_i2_extras int;
  v_i1_fours int; v_i1_sixes int; v_i2_fours int; v_i2_sixes int;
  v_p_runs int; v_p_balls int; v_p_wicket smallint; v_p_a uuid; v_p_b uuid;
begin
  select total_runs, total_balls, byes + leg_byes + wides + no_balls + penalty_runs
  into v_i1_runs, v_i1_balls, v_i1_extras
  from innings where match_id = p_match_id and innings_number = 1;

  select total_runs, total_balls, byes + leg_byes + wides + no_balls + penalty_runs
  into v_i2_runs, v_i2_balls, v_i2_extras
  from innings where match_id = p_match_id and innings_number = 2;

  select coalesce(sum(be.fours), 0), coalesce(sum(be.sixes), 0) into v_i1_fours, v_i1_sixes
  from innings_batting_entries be join innings i on i.id = be.innings_id
  where i.match_id = p_match_id and i.innings_number = 1;

  select coalesce(sum(be.fours), 0), coalesce(sum(be.sixes), 0) into v_i2_fours, v_i2_sixes
  from innings_batting_entries be join innings i on i.id = be.innings_id
  where i.match_id = p_match_id and i.innings_number = 2;

  select ip.runs, ip.balls, ip.wicket_number, ip.batter_a_id, ip.batter_b_id
  into v_p_runs, v_p_balls, v_p_wicket, v_p_a, v_p_b
  from innings_partnerships ip join innings i on i.id = ip.innings_id
  where i.match_id = p_match_id
  order by ip.runs desc limit 1;

  insert into match_statistics (
    match_id, innings_1_run_rate, innings_2_run_rate, innings_1_extras, innings_2_extras,
    innings_1_fours, innings_1_sixes, innings_2_fours, innings_2_sixes,
    highest_partnership_runs, highest_partnership_balls, highest_partnership_wicket,
    highest_partnership_batter_a_id, highest_partnership_batter_b_id, updated_at
  ) values (
    p_match_id,
    case when v_i1_balls > 0 then round(v_i1_runs::numeric * 6 / v_i1_balls, 2) else null end,
    case when v_i2_balls > 0 then round(v_i2_runs::numeric * 6 / v_i2_balls, 2) else null end,
    v_i1_extras, v_i2_extras, v_i1_fours, v_i1_sixes, v_i2_fours, v_i2_sixes,
    v_p_runs, v_p_balls, v_p_wicket, v_p_a, v_p_b, now()
  )
  on conflict (match_id) do update set
    innings_1_run_rate = excluded.innings_1_run_rate, innings_2_run_rate = excluded.innings_2_run_rate,
    innings_1_extras = excluded.innings_1_extras, innings_2_extras = excluded.innings_2_extras,
    innings_1_fours = excluded.innings_1_fours, innings_1_sixes = excluded.innings_1_sixes,
    innings_2_fours = excluded.innings_2_fours, innings_2_sixes = excluded.innings_2_sixes,
    highest_partnership_runs = excluded.highest_partnership_runs, highest_partnership_balls = excluded.highest_partnership_balls,
    highest_partnership_wicket = excluded.highest_partnership_wicket,
    highest_partnership_batter_a_id = excluded.highest_partnership_batter_a_id,
    highest_partnership_batter_b_id = excluded.highest_partnership_batter_b_id, updated_at = now();
end;
$$;

-- ---- The orchestrator: SQL-level fallback for manual/backfill recompute.
--    The primary, audited path from the app is the TypeScript StatsService
--    (lib/stats/), which calls the refresh_* functions individually and
--    logs to stats_jobs. This function exists for quick SQL-editor reruns.

create or replace function run_stats_service(p_match_id uuid)
returns void language plpgsql as $$
declare
  v_season_id uuid; v_league_id uuid; v_venue_id uuid; v_team_a uuid; v_team_b uuid;
  v_player_id uuid;
begin
  select season_id, league_id, venue_id, team_a_id, team_b_id
  into v_season_id, v_league_id, v_venue_id, v_team_a, v_team_b
  from matches where id = p_match_id;

  for v_player_id in
    select distinct be.player_id from innings_batting_entries be join innings i on i.id = be.innings_id
    where i.match_id = p_match_id
  loop
    perform refresh_player_batting_stats(v_season_id, v_player_id);
    perform refresh_player_league_batting_stats(v_league_id, v_player_id);
    perform refresh_player_career_batting_stats(v_player_id);
  end loop;

  for v_player_id in
    select distinct bo.player_id from innings_bowling_entries bo join innings i on i.id = bo.innings_id
    where i.match_id = p_match_id
  loop
    perform refresh_player_bowling_stats(v_season_id, v_player_id);
    perform refresh_player_league_bowling_stats(v_league_id, v_player_id);
    perform refresh_player_career_bowling_stats(v_player_id);
  end loop;

  perform refresh_team_points(v_season_id, v_team_a);
  perform refresh_team_points(v_season_id, v_team_b);
  perform refresh_team_season_statistics(v_season_id, v_team_a);
  perform refresh_team_season_statistics(v_season_id, v_team_b);
  perform refresh_league_season_statistics(v_season_id);

  if v_venue_id is not null then
    perform refresh_venue_statistics(v_venue_id);
  end if;

  perform refresh_match_records(p_match_id);
  perform refresh_match_statistics(p_match_id);
end;
$$;

-- ============================================================================
-- 6. ROW LEVEL SECURITY — public read, writes via service_role (or an
--    authenticated admin role once you build that login) only.
-- ============================================================================

alter table leagues enable row level security;
alter table venues enable row level security;
alter table teams enable row level security;
alter table players enable row level security;
alter table seasons enable row level security;
alter table season_teams enable row level security;
alter table season_squads enable row level security;
alter table matches enable row level security;
alter table innings enable row level security;
alter table innings_batting_entries enable row level security;
alter table innings_bowling_entries enable row level security;
alter table innings_partnerships enable row level security;
alter table match_statistics enable row level security;
alter table stats_jobs enable row level security;
alter table season_points_table enable row level security;
alter table player_season_batting_stats enable row level security;
alter table player_league_batting_stats enable row level security;
alter table player_career_batting_stats enable row level security;
alter table player_season_bowling_stats enable row level security;
alter table player_league_bowling_stats enable row level security;
alter table player_career_bowling_stats enable row level security;
alter table team_season_statistics enable row level security;
alter table league_season_statistics enable row level security;
alter table venue_statistics enable row level security;
alter table batting_records enable row level security;
alter table bowling_records enable row level security;
alter table team_records enable row level security;
alter table venue_records enable row level security;
alter table news_articles enable row level security;

create policy "public read" on leagues for select using (true);
create policy "public read" on venues for select using (true);
create policy "public read" on teams for select using (true);
create policy "public read" on players for select using (true);
create policy "public read" on seasons for select using (true);
create policy "public read" on season_teams for select using (true);
create policy "public read" on season_squads for select using (true);
create policy "public read" on matches for select using (true);
create policy "public read" on innings for select using (true);
create policy "public read" on innings_batting_entries for select using (true);
create policy "public read" on innings_bowling_entries for select using (true);
create policy "public read" on innings_partnerships for select using (true);
create policy "public read" on match_statistics for select using (true);
-- stats_jobs: no public policy — internal/debugging data, service_role only.
create policy "public read" on season_points_table for select using (true);
create policy "public read" on player_season_batting_stats for select using (true);
create policy "public read" on player_league_batting_stats for select using (true);
create policy "public read" on player_career_batting_stats for select using (true);
create policy "public read" on player_season_bowling_stats for select using (true);
create policy "public read" on player_league_bowling_stats for select using (true);
create policy "public read" on player_career_bowling_stats for select using (true);
create policy "public read" on team_season_statistics for select using (true);
create policy "public read" on league_season_statistics for select using (true);
create policy "public read" on venue_statistics for select using (true);
create policy "public read" on batting_records for select using (true);
create policy "public read" on bowling_records for select using (true);
create policy "public read" on team_records for select using (true);
create policy "public read" on venue_records for select using (true);
create policy "public read published" on news_articles for select using (status = 'published');
