-- ============================================================================
-- CricCity Raw Database Schema for Supabase PostgreSQL
-- Source-of-truth design: stores RAW/SOURCE data only.
-- No derived statistics, aggregations, or calculated tables.
-- ============================================================================

-- ============================================================================
-- 1. LEAGUES / COMPETITIONS
-- ============================================================================
-- Source: Cricsheet info.event.name + CricCity manual
-- One row per competition (e.g. "Indian Premier League", "The Ashes")

CREATE TABLE leagues (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,                          -- "Indian Premier League"
  short_name    text,                                   -- "IPL"
  slug          text NOT NULL UNIQUE,                   -- "ipl"
  format        text,                                   -- "T20" / "ODI" / "Test" / "mixed"
  gender        text DEFAULT 'male',                    -- "male" / "female"
  competition_type text,                                -- "league" / "bilateral" / "tournament" / "qualifier"
  country       text,                                   -- "India"
  region        text,                                   -- "Asia" / "Global"
  administrator text,                                   -- "BCCI" / "ICC"
  cricsheet_id  text UNIQUE,                            -- Cricsheet competition identifier
  -- CricCity CMS fields (manually maintained)
  logo_url      text,
  background_image_url text,
  description   text,
  is_active     boolean DEFAULT true,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE INDEX idx_leagues_slug ON leagues (slug);
CREATE INDEX idx_leagues_format ON leagues (format);
CREATE INDEX idx_leagues_is_active ON leagues (is_active) WHERE is_active = true;


-- ============================================================================
-- 2. SEASONS
-- ============================================================================
-- Source: Cricsheet info.season + CricCity manual
-- One row per season of a league (e.g. "IPL 2026", "Ashes 2025")

CREATE TABLE seasons (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id     uuid NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  label         text NOT NULL,                          -- "IPL 2026" / "2025/26"
  cricsheet_season text,                                -- raw Cricsheet season value
  start_date    date,
  end_date      date,
  status        text DEFAULT 'upcoming',                -- "upcoming" / "ongoing" / "completed"
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now(),
  UNIQUE (league_id, label)
);

CREATE INDEX idx_seasons_league_id ON seasons (league_id);
CREATE INDEX idx_seasons_status ON seasons (status);


-- ============================================================================
-- 3. TEAMS
-- ============================================================================
-- Source: Cricsheet info.teams + info.registry.people + CricCity manual
-- One row per team across all competitions

CREATE TABLE teams (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,                          -- "Mumbai Indians"
  short_name    text,                                   -- "MI"
  slug          text NOT NULL UNIQUE,                   -- "mumbai-indians"
  cricsheet_name text,                                  -- exact Cricsheet team name for matching
  team_type     text DEFAULT 'club',                    -- "club" / "national" / "associate"
  country       text,                                   -- "India"
  -- CricCity CMS fields (manually maintained)
  logo_url      text,
  home_venue_id uuid REFERENCES venues(id),             -- added after venues table
  founded_year  int,
  is_active     boolean DEFAULT true,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE INDEX idx_teams_slug ON teams (slug);
CREATE INDEX idx_teams_cricsheet_name ON teams (cricsheet_name);


-- ============================================================================
-- 4. PLAYERS
-- ============================================================================
-- Source: Cricsheet info.registry.people + CricCity manual
-- One row per player across all competitions

CREATE TABLE players (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cricsheet_id  text UNIQUE,                            -- Cricsheet registry person ID
  full_name     text NOT NULL,                          -- "Virat Kohli"
  cricsheet_name text,                                  -- exact name as it appears in Cricsheet data
  slug          text NOT NULL UNIQUE,                   -- "virat-kohli"
  -- CricCity CMS fields (manually maintained, not from Cricsheet)
  known_as      text,                                   -- "King Kohli" / alternate display name
  date_of_birth date,
  nationality   text,
  batting_style text,                                   -- "Right-hand bat"
  bowling_style text,                                   -- "Right-arm medium"
  role          text,                                   -- "Batter" / "Bowler" / "All-rounder" / "WK-Batter"
  photo_url     text,
  is_active     boolean DEFAULT true,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE INDEX idx_players_slug ON players (slug);
CREATE INDEX idx_players_cricsheet_id ON players (cricsheet_id);
CREATE INDEX idx_players_full_name ON players USING gin (full_name gin_trgm_ops);


-- ============================================================================
-- 5. VENUES
-- ============================================================================
-- Source: Cricsheet info.venue + info.city + CricCity manual
-- One row per venue

CREATE TABLE venues (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,                          -- "Wankhede Stadium"
  city          text,                                   -- "Mumbai"
  country       text,                                   -- "India"
  slug          text NOT NULL UNIQUE,                   -- "wankhede-stadium"
  cricsheet_name text,                                  -- exact venue name in Cricsheet for matching
  -- CricCity CMS fields (manually maintained)
  capacity      text,
  image_url     text,
  latitude      numeric,
  longitude     numeric,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

CREATE INDEX idx_venues_slug ON venues (slug);
CREATE INDEX idx_venues_cricsheet_name ON venues (cricsheet_name);

-- Add deferred FK for teams.home_venue_id
ALTER TABLE teams ADD CONSTRAINT fk_teams_home_venue
  FOREIGN KEY (home_venue_id) REFERENCES venues(id);


-- ============================================================================
-- 6. MATCHES
-- ============================================================================
-- Source: Cricsheet info object — the central fact table
-- One row per match

CREATE TABLE matches (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cricsheet_id    text UNIQUE,                          -- Cricsheet match file identifier (e.g. "1417866")

  -- Relationships
  league_id       uuid REFERENCES leagues(id),
  season_id       uuid REFERENCES seasons(id),
  venue_id        uuid REFERENCES venues(id),
  team_a_id       uuid NOT NULL REFERENCES teams(id),
  team_b_id       uuid NOT NULL REFERENCES teams(id),

  -- Match metadata (from Cricsheet info)
  match_date      date NOT NULL,
  match_dates     date[],                               -- array for multi-day matches (Tests)
  match_time      time,                                 -- start time if available
  format          text NOT NULL,                        -- "T20" / "ODI" / "Test" / "T10"
  gender          text DEFAULT 'male',                  -- "male" / "female"
  match_type      text,                                 -- Cricsheet match_type raw value
  match_type_number int,                                -- Cricsheet match_type_number

  -- Event context (from Cricsheet info.event)
  event_name      text,                                 -- Cricsheet event name (may differ from league name)
  match_number    text,                                 -- "1" / "Final" / "Semi-Final 1"
  stage           text,                                 -- "Group" / "Super 8" / "Qualifier 1" / "Final"
  group_name      text,                                 -- "Group A" / "Pool 1"

  -- City (sometimes separate from venue in Cricsheet)
  city            text,

  -- Toss
  toss_winner_id  uuid REFERENCES teams(id),
  toss_decision   text,                                 -- "bat" / "field"

  -- Result
  winner_id       uuid REFERENCES teams(id),            -- NULL for no result / tie / draw
  result_type     text,                                 -- "normal" / "tie" / "draw" / "no_result" / "abandoned"
  win_by_runs     int,
  win_by_wickets  int,
  win_by_innings  int,                                  -- for Test matches
  method          text,                                 -- "D/L" / "DLS" / "VJD" if result adjusted
  outcome_raw     jsonb,                                -- store full Cricsheet outcome object for edge cases

  -- Player of the match
  player_of_match_id uuid REFERENCES players(id),
  player_of_match_second_id uuid REFERENCES players(id), -- some matches have two POMs

  -- Match status
  status          text DEFAULT 'scheduled',             -- "scheduled" / "live" / "completed" / "abandoned"

  -- Overs per side (for limited-overs matches)
  overs_per_side  int,                                  -- 20 / 50 / NULL for Tests

  -- Raw source preservation
  cricsheet_meta  jsonb,                                -- any extra Cricsheet info fields not mapped above

  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE INDEX idx_matches_league_id ON matches (league_id);
CREATE INDEX idx_matches_season_id ON matches (season_id);
CREATE INDEX idx_matches_venue_id ON matches (venue_id);
CREATE INDEX idx_matches_team_a_id ON matches (team_a_id);
CREATE INDEX idx_matches_team_b_id ON matches (team_b_id);
CREATE INDEX idx_matches_match_date ON matches (match_date DESC);
CREATE INDEX idx_matches_format ON matches (format);
CREATE INDEX idx_matches_status ON matches (status);
CREATE INDEX idx_matches_winner_id ON matches (winner_id);
CREATE INDEX idx_matches_cricsheet_id ON matches (cricsheet_id);
-- Composite: league + season (common query pattern)
CREATE INDEX idx_matches_league_season ON matches (league_id, season_id);
-- Composite: head-to-head lookups
CREATE INDEX idx_matches_teams ON matches (team_a_id, team_b_id);


-- ============================================================================
-- 7. MATCH PLAYERS (PLAYING XI)
-- ============================================================================
-- Source: Cricsheet info.players
-- One row per player per match (the playing XI / substitutes)

CREATE TABLE match_players (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id      uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  team_id       uuid NOT NULL REFERENCES teams(id),
  player_id     uuid NOT NULL REFERENCES players(id),
  is_playing_xi boolean DEFAULT true,                   -- false for substitutes
  is_captain    boolean DEFAULT false,
  is_keeper     boolean DEFAULT false,                  -- wicketkeeper
  is_substitute boolean DEFAULT false,                  -- impact sub / concussion sub
  batting_position int,                                 -- if known from source
  UNIQUE (match_id, player_id)
);

CREATE INDEX idx_match_players_match_id ON match_players (match_id);
CREATE INDEX idx_match_players_player_id ON match_players (player_id);
CREATE INDEX idx_match_players_team_id ON match_players (team_id);


-- ============================================================================
-- 8. MATCH OFFICIALS
-- ============================================================================
-- Source: Cricsheet info.officials
-- One row per official per match

CREATE TABLE match_officials (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id      uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  official_name text NOT NULL,                          -- "Nitin Menon"
  role          text NOT NULL,                          -- "umpire" / "tv_umpire" / "reserve_umpire" / "match_referee"
  player_id     uuid REFERENCES players(id),            -- optional link if official is in players table
  cricsheet_id  text                                    -- Cricsheet registry ID for the official
);

CREATE INDEX idx_match_officials_match_id ON match_officials (match_id);
CREATE INDEX idx_match_officials_role ON match_officials (role);


-- ============================================================================
-- 9. INNINGS
-- ============================================================================
-- Source: Cricsheet innings array
-- One row per innings per match (typically 2-4 per match)

CREATE TABLE innings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id        uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  innings_number  int NOT NULL,                         -- 1, 2, 3, 4 (or 5+ for super overs)
  batting_team_id uuid NOT NULL REFERENCES teams(id),
  bowling_team_id uuid NOT NULL REFERENCES teams(id),

  -- Target (for chase innings)
  target_runs     int,                                  -- target set for this innings
  target_overs    numeric(5,1),                         -- target overs (if reduced)

  -- Innings state
  is_super_over   boolean DEFAULT false,
  declared        boolean DEFAULT false,                -- Test match declaration
  forfeited       boolean DEFAULT false,                -- forfeited innings

  -- Powerplay info (if at innings level in source)
  powerplay_info  jsonb,                                -- raw powerplay data from Cricsheet

  -- Raw source preservation
  cricsheet_meta  jsonb,                                -- any extra Cricsheet innings fields

  created_at      timestamptz DEFAULT now(),
  UNIQUE (match_id, innings_number)
);

CREATE INDEX idx_innings_match_id ON innings (match_id);
CREATE INDEX idx_innings_batting_team_id ON innings (batting_team_id);


-- ============================================================================
-- 10. DELIVERIES
-- ============================================================================
-- Source: Cricsheet innings[].overs[].deliveries[]
-- One row per delivery — the most granular raw data table.
-- All statistics are derived from this table.

CREATE TABLE deliveries (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id          uuid NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  innings_id        uuid NOT NULL REFERENCES innings(id) ON DELETE CASCADE,

  -- Ball identification
  over_number       int NOT NULL,                       -- 0-indexed over (Cricsheet format)
  ball_number       int NOT NULL,                       -- delivery within the over (0-indexed)
  ball_display      text,                               -- display string e.g. "6.1", "19.4" (1-indexed)

  -- Players involved
  batter_id         uuid NOT NULL REFERENCES players(id),
  non_striker_id    uuid NOT NULL REFERENCES players(id),
  bowler_id         uuid NOT NULL REFERENCES players(id),

  -- Runs
  batter_runs       int NOT NULL DEFAULT 0,             -- runs off the bat
  extras_runs       int NOT NULL DEFAULT 0,             -- total extras on this delivery
  total_runs        int NOT NULL DEFAULT 0,             -- batter_runs + extras_runs

  -- Extras breakdown
  is_wide           boolean DEFAULT false,
  is_noball         boolean DEFAULT false,
  is_bye            boolean DEFAULT false,
  is_legbye         boolean DEFAULT false,
  is_penalty        boolean DEFAULT false,
  wide_runs         int DEFAULT 0,
  noball_runs       int DEFAULT 0,
  bye_runs          int DEFAULT 0,
  legbye_runs       int DEFAULT 0,
  penalty_runs      int DEFAULT 0,

  -- Wicket info (NULL if no wicket on this delivery)
  is_wicket         boolean DEFAULT false,
  wicket_kind       text,                               -- "bowled" / "caught" / "lbw" / "run out" / "stumped" etc.
  player_out_id     uuid REFERENCES players(id),        -- player dismissed
  -- Fielders involved in dismissal (can be multiple for run outs)
  fielders          jsonb,                              -- [{player_id, name, substitute}]

  -- DRS / Review info
  has_review        boolean DEFAULT false,
  review_by         text,                               -- team name that reviewed
  review_umpire     text,
  review_batter_id  uuid REFERENCES players(id),
  review_bowler_id  uuid REFERENCES players(id),
  review_decision   text,                               -- "upheld" / "overturned" / "struck_off"
  review_type       text,                               -- "not_out" / "caught" etc.
  review_umpires_call boolean,

  -- Powerplay context
  powerplay_type    text,                               -- "mandatory" / "batting" / "bowling" if applicable

  -- Raw source preservation
  cricsheet_meta    jsonb,                              -- any extra delivery fields from Cricsheet

  created_at        timestamptz DEFAULT now()
);

-- Primary query patterns for deliveries
CREATE INDEX idx_deliveries_match_id ON deliveries (match_id);
CREATE INDEX idx_deliveries_innings_id ON deliveries (innings_id);
CREATE INDEX idx_deliveries_batter_id ON deliveries (batter_id);
CREATE INDEX idx_deliveries_bowler_id ON deliveries (bowler_id);
CREATE INDEX idx_deliveries_player_out_id ON deliveries (player_out_id) WHERE player_out_id IS NOT NULL;
-- Ball order within an innings
CREATE INDEX idx_deliveries_innings_ball_order ON deliveries (innings_id, over_number, ball_number);
-- Wickets lookup
CREATE INDEX idx_deliveries_wickets ON deliveries (innings_id) WHERE is_wicket = true;


-- ============================================================================
-- 11. SEASON TEAMS
-- ============================================================================
-- Source: derived from matches or manually maintained
-- Which teams participated in which season

CREATE TABLE season_teams (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id     uuid NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  team_id       uuid NOT NULL REFERENCES teams(id),
  UNIQUE (season_id, team_id)
);

CREATE INDEX idx_season_teams_season_id ON season_teams (season_id);
CREATE INDEX idx_season_teams_team_id ON season_teams (team_id);


-- ============================================================================
-- 12. SEASON SQUADS
-- ============================================================================
-- Source: CricCity manual / external source (NOT from Cricsheet)
-- Full squad for a team in a season (broader than per-match playing XI)

CREATE TABLE season_squads (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id       uuid NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  team_id         uuid NOT NULL REFERENCES teams(id),
  player_id       uuid NOT NULL REFERENCES players(id),
  is_captain      boolean DEFAULT false,
  is_wicketkeeper boolean DEFAULT false,
  jersey_number   int,
  squad_role      text,                                 -- "Batter" / "Bowler" / "All-rounder" / "WK"
  is_overseas     boolean DEFAULT false,
  added_date      date,                                 -- date player was added to squad
  removed_date    date,                                 -- date player was removed (trade/release)
  UNIQUE (season_id, team_id, player_id)
);

CREATE INDEX idx_season_squads_season_team ON season_squads (season_id, team_id);
CREATE INDEX idx_season_squads_player_id ON season_squads (player_id);


-- ============================================================================
-- 13. POINTS TABLE (SEASON STANDINGS — SOURCE DATA)
-- ============================================================================
-- Source: CricCity manual or official league source
-- Raw standings data as published by the league — NOT calculated from matches.
-- This stores the OFFICIAL points table, which may include bonus points,
-- NRR adjustments, deductions, etc. that cannot be derived from match data alone.

CREATE TABLE season_standings (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id       uuid NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  team_id         uuid NOT NULL REFERENCES teams(id),
  position        int,                                  -- standing position (1, 2, 3...)
  played          int DEFAULT 0,
  won             int DEFAULT 0,
  lost            int DEFAULT 0,
  tied            int DEFAULT 0,
  no_result       int DEFAULT 0,
  points          numeric(6,2) DEFAULT 0,               -- points (may be fractional in some leagues)
  net_run_rate    numeric(8,4),                          -- official NRR
  bonus_points    numeric(6,2) DEFAULT 0,               -- bonus points if applicable
  penalty_points  numeric(6,2) DEFAULT 0,               -- deductions if applicable
  qualified       boolean,                              -- qualified for next stage
  updated_at      timestamptz DEFAULT now(),
  UNIQUE (season_id, team_id)
);

CREATE INDEX idx_season_standings_season_id ON season_standings (season_id);


-- ============================================================================
-- 14. NEWS / ARTICLES (CMS)
-- ============================================================================
-- Source: CricCity manual (editorial content)
-- Not from Cricsheet — CricCity editorial/CMS content

CREATE TABLE news_articles (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  slug            text NOT NULL UNIQUE,
  content         text,
  excerpt         text,
  cover_image_url text,
  author          text,
  category        text,
  status          text DEFAULT 'draft',                 -- "draft" / "published"
  published_at    timestamptz,
  -- Optional relationships to cricket entities
  league_id       uuid REFERENCES leagues(id),
  season_id       uuid REFERENCES seasons(id),
  match_id        uuid REFERENCES matches(id),
  team_id         uuid REFERENCES teams(id),
  player_id       uuid REFERENCES players(id),
  tags            text[],
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE INDEX idx_news_articles_slug ON news_articles (slug);
CREATE INDEX idx_news_articles_status ON news_articles (status) WHERE status = 'published';
CREATE INDEX idx_news_articles_league_id ON news_articles (league_id);
CREATE INDEX idx_news_articles_published_at ON news_articles (published_at DESC);


-- ============================================================================
-- ENABLE EXTENSIONS
-- ============================================================================
-- Required for trigram search on player names
CREATE EXTENSION IF NOT EXISTS pg_trgm;


-- ============================================================================
-- ROW LEVEL SECURITY (Supabase)
-- ============================================================================
-- Enable RLS on all tables (Supabase requirement)
-- Default: allow anonymous read access, restrict writes to service role

ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_officials ENABLE ROW LEVEL SECURITY;
ALTER TABLE innings ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE season_teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE season_squads ENABLE ROW LEVEL SECURITY;
ALTER TABLE season_standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;

-- Public read access policies
CREATE POLICY "Public read" ON leagues FOR SELECT USING (true);
CREATE POLICY "Public read" ON seasons FOR SELECT USING (true);
CREATE POLICY "Public read" ON teams FOR SELECT USING (true);
CREATE POLICY "Public read" ON players FOR SELECT USING (true);
CREATE POLICY "Public read" ON venues FOR SELECT USING (true);
CREATE POLICY "Public read" ON matches FOR SELECT USING (true);
CREATE POLICY "Public read" ON match_players FOR SELECT USING (true);
CREATE POLICY "Public read" ON match_officials FOR SELECT USING (true);
CREATE POLICY "Public read" ON innings FOR SELECT USING (true);
CREATE POLICY "Public read" ON deliveries FOR SELECT USING (true);
CREATE POLICY "Public read" ON season_teams FOR SELECT USING (true);
CREATE POLICY "Public read" ON season_squads FOR SELECT USING (true);
CREATE POLICY "Public read" ON season_standings FOR SELECT USING (true);
CREATE POLICY "Public read" ON news_articles FOR SELECT USING (status = 'published');
