-- =============================================================================
-- CricCity Database Schema
-- Supabase (PostgreSQL) - public schema
-- Generated from information_schema on 2026-08-24
-- =============================================================================
--
-- NOTE: Foreign key references are shown as comments (-- FK ->) based on
-- column naming conventions. Actual constraints may differ.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Core Entities
-- -----------------------------------------------------------------------------

CREATE TABLE leagues (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    slug                           TEXT NOT NULL,
    name                           TEXT NOT NULL,
    short_name                     TEXT,
    competition_type               TEXT NOT NULL,
    format                         TEXT NOT NULL,
    description                    TEXT,
    logo_url                       TEXT,
    country                        TEXT,
    administrator                  TEXT,
    founded                        TEXT,
    official_website               TEXT,
    accent_color                   TEXT,
    background_image_url           TEXT,
    status                         TEXT NOT NULL DEFAULT 'active'::text,
    sort_order                     INTEGER NOT NULL DEFAULT 0,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE seasons (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    league_id                      UUID NOT NULL,  -- FK -> leagues(id)
    slug                           TEXT NOT NULL,
    label                          TEXT NOT NULL,
    start_date                     DATE,
    end_date                       DATE,
    is_current                     BOOLEAN NOT NULL DEFAULT false,
    number_of_teams                INTEGER,
    current_champion_id            UUID,
    status                         TEXT NOT NULL DEFAULT 'upcoming'::text,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE teams (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    slug                           TEXT NOT NULL,
    name                           TEXT NOT NULL,
    short_name                     TEXT NOT NULL,
    logo_url                       TEXT,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    home_venue_id                  UUID   -- FK -> venues(id)
);

CREATE TABLE players (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    slug                           TEXT NOT NULL,
    full_name                      TEXT NOT NULL,
    batting_style                  TEXT,
    bowling_style                  TEXT,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE venues (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    slug                           TEXT NOT NULL,
    name                           TEXT NOT NULL,
    city                           TEXT,
    country                        TEXT,
    capacity                       TEXT,
    image_url                      TEXT,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    also_known_as                  TEXT[],
    former_name                    TEXT[],
    region                         TEXT,
    opened                         TEXT,
    governing_body                 TEXT,
    timezone                       TEXT,
    ends                           TEXT[],
    floodlights                    TEXT,
    pitch_type                     TEXT,
    ground_size                    TEXT,
    formats_hosted                 TEXT[]
);


-- -----------------------------------------------------------------------------
-- Season Relationships
-- -----------------------------------------------------------------------------

CREATE TABLE season_teams (
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    team_id                        UUID NOT NULL   -- FK -> teams(id)
);

CREATE TABLE season_squads (
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    team_id                        UUID NOT NULL,  -- FK -> teams(id)
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    is_captain                     BOOLEAN NOT NULL DEFAULT false,
    is_wicketkeeper                BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE season_points_table (
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    team_id                        UUID NOT NULL,  -- FK -> teams(id)
    played                         INTEGER NOT NULL DEFAULT 0,
    won                            INTEGER NOT NULL DEFAULT 0,
    lost                           INTEGER NOT NULL DEFAULT 0,
    tied                           INTEGER NOT NULL DEFAULT 0,
    no_result                      INTEGER NOT NULL DEFAULT 0,
    points                         INTEGER NOT NULL DEFAULT 0,
    runs_scored                    INTEGER NOT NULL DEFAULT 0,
    balls_faced                    INTEGER NOT NULL DEFAULT 0,
    runs_conceded                  INTEGER NOT NULL DEFAULT 0,
    balls_bowled                   INTEGER NOT NULL DEFAULT 0,
    net_run_rate                   NUMERIC NOT NULL DEFAULT 0,
    position                       INTEGER,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- -----------------------------------------------------------------------------
-- Matches & Innings
-- -----------------------------------------------------------------------------

CREATE TABLE matches (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    league_id                      UUID NOT NULL,  -- FK -> leagues(id)
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    venue_id                       UUID,  -- FK -> venues(id)
    team_a_id                      UUID NOT NULL,
    team_b_id                      UUID NOT NULL,
    match_number                   TEXT,
    stage                          TEXT,
    match_date                     DATE NOT NULL,
    match_time                     TIME WITHOUT TIME ZONE,
    format                         TEXT NOT NULL,
    toss_winner_id                 UUID,  -- FK -> teams(id)
    toss_decision                  TEXT,
    winner_id                      UUID,  -- FK -> teams(id)
    win_by_runs                    INTEGER,
    win_by_wickets                 INTEGER,
    result_type                    TEXT,
    player_of_match_id             UUID,  -- FK -> players(id)
    status                         TEXT NOT NULL DEFAULT 'upcoming'::text,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    umpire_1                       TEXT,
    umpire_2                       TEXT,
    third_umpire                   TEXT,
    referee                        TEXT
);

CREATE TABLE innings (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    match_id                       UUID NOT NULL,  -- FK -> matches(id)
    innings_number                 SMALLINT NOT NULL,
    batting_team_id                UUID NOT NULL,  -- FK -> teams(id)
    bowling_team_id                UUID NOT NULL,  -- FK -> teams(id)
    total_runs                     INTEGER NOT NULL DEFAULT 0,
    total_wickets                  INTEGER NOT NULL DEFAULT 0,
    total_balls                    INTEGER NOT NULL DEFAULT 0,
    byes                           INTEGER NOT NULL DEFAULT 0,
    leg_byes                       INTEGER NOT NULL DEFAULT 0,
    wides                          INTEGER NOT NULL DEFAULT 0,
    no_balls                       INTEGER NOT NULL DEFAULT 0,
    penalty_runs                   INTEGER NOT NULL DEFAULT 0,
    is_declared                    BOOLEAN NOT NULL DEFAULT false,
    total_overs_display            TEXT
);


-- -----------------------------------------------------------------------------
-- Innings Detail
-- -----------------------------------------------------------------------------

CREATE TABLE innings_batting_entries (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    innings_id                     UUID NOT NULL,  -- FK -> innings(id)
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    batting_position               SMALLINT NOT NULL,
    runs                           INTEGER NOT NULL DEFAULT 0,
    balls_faced                    INTEGER NOT NULL DEFAULT 0,
    fours                          INTEGER NOT NULL DEFAULT 0,
    sixes                          INTEGER NOT NULL DEFAULT 0,
    is_not_out                     BOOLEAN NOT NULL DEFAULT false,
    dismissal_type                 TEXT,
    dismissal_bowler_id            UUID,  -- FK -> players(id)
    dismissal_fielder_id           UUID,  -- FK -> players(id)
    strike_rate                    NUMERIC
);

CREATE TABLE innings_bowling_entries (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    innings_id                     UUID NOT NULL,  -- FK -> innings(id)
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    balls_bowled                   INTEGER NOT NULL DEFAULT 0,
    maidens                        INTEGER NOT NULL DEFAULT 0,
    runs_conceded                  INTEGER NOT NULL DEFAULT 0,
    wickets                        INTEGER NOT NULL DEFAULT 0,
    overs_display                  TEXT,
    economy                        NUMERIC
);

CREATE TABLE innings_partnerships (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    innings_id                     UUID NOT NULL,  -- FK -> innings(id)
    wicket_number                  SMALLINT NOT NULL,
    batter_a_id                    UUID NOT NULL,
    batter_b_id                    UUID NOT NULL,
    runs                           INTEGER NOT NULL DEFAULT 0,
    balls                          INTEGER NOT NULL DEFAULT 0
);


-- -----------------------------------------------------------------------------
-- Player Statistics
-- -----------------------------------------------------------------------------

CREATE TABLE player_career_batting_stats (
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    matches                        INTEGER NOT NULL DEFAULT 0,
    innings                        INTEGER NOT NULL DEFAULT 0,
    runs                           INTEGER NOT NULL DEFAULT 0,
    balls_faced                    INTEGER NOT NULL DEFAULT 0,
    fours                          INTEGER NOT NULL DEFAULT 0,
    sixes                          INTEGER NOT NULL DEFAULT 0,
    not_outs                       INTEGER NOT NULL DEFAULT 0,
    high_score                     INTEGER NOT NULL DEFAULT 0,
    fifties                        INTEGER NOT NULL DEFAULT 0,
    hundreds                       INTEGER NOT NULL DEFAULT 0,
    average                        NUMERIC,
    strike_rate                    NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE player_career_bowling_stats (
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    matches                        INTEGER NOT NULL DEFAULT 0,
    innings                        INTEGER NOT NULL DEFAULT 0,
    balls_bowled                   INTEGER NOT NULL DEFAULT 0,
    runs_conceded                  INTEGER NOT NULL DEFAULT 0,
    wickets                        INTEGER NOT NULL DEFAULT 0,
    best_bowling_wickets           INTEGER,
    best_bowling_runs              INTEGER,
    four_wicket_hauls              INTEGER NOT NULL DEFAULT 0,
    five_wicket_hauls              INTEGER NOT NULL DEFAULT 0,
    average                        NUMERIC,
    economy                        NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE player_league_batting_stats (
    league_id                      UUID NOT NULL,  -- FK -> leagues(id)
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    matches                        INTEGER NOT NULL DEFAULT 0,
    innings                        INTEGER NOT NULL DEFAULT 0,
    runs                           INTEGER NOT NULL DEFAULT 0,
    balls_faced                    INTEGER NOT NULL DEFAULT 0,
    fours                          INTEGER NOT NULL DEFAULT 0,
    sixes                          INTEGER NOT NULL DEFAULT 0,
    not_outs                       INTEGER NOT NULL DEFAULT 0,
    high_score                     INTEGER NOT NULL DEFAULT 0,
    fifties                        INTEGER NOT NULL DEFAULT 0,
    hundreds                       INTEGER NOT NULL DEFAULT 0,
    average                        NUMERIC,
    strike_rate                    NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE player_league_bowling_stats (
    league_id                      UUID NOT NULL,  -- FK -> leagues(id)
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    matches                        INTEGER NOT NULL DEFAULT 0,
    innings                        INTEGER NOT NULL DEFAULT 0,
    balls_bowled                   INTEGER NOT NULL DEFAULT 0,
    runs_conceded                  INTEGER NOT NULL DEFAULT 0,
    wickets                        INTEGER NOT NULL DEFAULT 0,
    best_bowling_wickets           INTEGER,
    best_bowling_runs              INTEGER,
    four_wicket_hauls              INTEGER NOT NULL DEFAULT 0,
    five_wicket_hauls              INTEGER NOT NULL DEFAULT 0,
    average                        NUMERIC,
    economy                        NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE player_season_batting_stats (
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    team_id                        UUID,  -- FK -> teams(id)
    matches                        INTEGER NOT NULL DEFAULT 0,
    innings                        INTEGER NOT NULL DEFAULT 0,
    runs                           INTEGER NOT NULL DEFAULT 0,
    balls_faced                    INTEGER NOT NULL DEFAULT 0,
    fours                          INTEGER NOT NULL DEFAULT 0,
    sixes                          INTEGER NOT NULL DEFAULT 0,
    not_outs                       INTEGER NOT NULL DEFAULT 0,
    high_score                     INTEGER NOT NULL DEFAULT 0,
    fifties                        INTEGER NOT NULL DEFAULT 0,
    hundreds                       INTEGER NOT NULL DEFAULT 0,
    average                        NUMERIC,
    strike_rate                    NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE player_season_bowling_stats (
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    player_id                      UUID NOT NULL,  -- FK -> players(id)
    team_id                        UUID,  -- FK -> teams(id)
    matches                        INTEGER NOT NULL DEFAULT 0,
    innings                        INTEGER NOT NULL DEFAULT 0,
    balls_bowled                   INTEGER NOT NULL DEFAULT 0,
    runs_conceded                  INTEGER NOT NULL DEFAULT 0,
    wickets                        INTEGER NOT NULL DEFAULT 0,
    best_bowling_wickets           INTEGER,
    best_bowling_runs              INTEGER,
    four_wicket_hauls              INTEGER NOT NULL DEFAULT 0,
    five_wicket_hauls              INTEGER NOT NULL DEFAULT 0,
    average                        NUMERIC,
    economy                        NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- -----------------------------------------------------------------------------
-- Aggregate Statistics
-- -----------------------------------------------------------------------------

CREATE TABLE match_statistics (
    match_id                       UUID NOT NULL,  -- FK -> matches(id)
    innings_1_run_rate             NUMERIC,
    innings_2_run_rate             NUMERIC,
    innings_1_extras               INTEGER,
    innings_2_extras               INTEGER,
    innings_1_fours                INTEGER,
    innings_1_sixes                INTEGER,
    innings_2_fours                INTEGER,
    innings_2_sixes                INTEGER,
    highest_partnership_runs       INTEGER,
    highest_partnership_balls      INTEGER,
    highest_partnership_wicket     SMALLINT,
    highest_partnership_batter_a_id UUID,
    highest_partnership_batter_b_id UUID,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE league_season_statistics (
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    matches_played                 INTEGER NOT NULL DEFAULT 0,
    highest_total                  INTEGER,
    highest_total_match_id         UUID,
    highest_total_team_id          UUID,
    lowest_total                   INTEGER,
    lowest_total_match_id          UUID,
    lowest_total_team_id           UUID,
    total_sixes                    INTEGER NOT NULL DEFAULT 0,
    total_fours                    INTEGER NOT NULL DEFAULT 0,
    highest_individual_score       INTEGER,
    highest_individual_score_player_id UUID,
    highest_individual_score_match_id UUID,
    best_bowling_wickets           INTEGER,
    best_bowling_runs              INTEGER,
    best_bowling_player_id         UUID,
    best_bowling_match_id          UUID,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE team_season_statistics (
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    team_id                        UUID NOT NULL,  -- FK -> teams(id)
    highest_total                  INTEGER,
    highest_total_match_id         UUID,
    lowest_total                   INTEGER,
    lowest_total_match_id          UUID,
    total_sixes                    INTEGER NOT NULL DEFAULT 0,
    total_fours                    INTEGER NOT NULL DEFAULT 0,
    total_wickets_taken            INTEGER NOT NULL DEFAULT 0,
    average_run_rate               NUMERIC,
    average_economy                NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE venue_statistics (
    venue_id                       UUID NOT NULL,  -- FK -> venues(id)
    matches_played                 INTEGER NOT NULL DEFAULT 0,
    avg_first_innings_score        NUMERIC,
    avg_second_innings_score       NUMERIC,
    highest_total                  INTEGER,
    highest_total_match_id         UUID,
    lowest_total                   INTEGER,
    lowest_total_match_id          UUID,
    toss_win_pct                   NUMERIC,
    bat_first_win_pct              NUMERIC,
    chase_win_pct                  NUMERIC,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- -----------------------------------------------------------------------------
-- Records
-- -----------------------------------------------------------------------------

CREATE TABLE batting_records (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    record_type                    TEXT NOT NULL,
    player_id                      UUID,  -- FK -> players(id)
    team_id                        UUID,  -- FK -> teams(id)
    match_id                       UUID,  -- FK -> matches(id)
    value_numeric                  NUMERIC NOT NULL,
    value_display                  TEXT,
    achieved_on                    DATE,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bowling_records (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    record_type                    TEXT NOT NULL,
    player_id                      UUID,  -- FK -> players(id)
    team_id                        UUID,  -- FK -> teams(id)
    match_id                       UUID,  -- FK -> matches(id)
    value_numeric                  NUMERIC NOT NULL,
    value_display                  TEXT,
    achieved_on                    DATE,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE team_records (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    season_id                      UUID NOT NULL,  -- FK -> seasons(id)
    record_type                    TEXT NOT NULL,
    team_id                        UUID,  -- FK -> teams(id)
    match_id                       UUID,  -- FK -> matches(id)
    value_numeric                  NUMERIC NOT NULL,
    value_display                  TEXT,
    achieved_on                    DATE,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE venue_records (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    venue_id                       UUID NOT NULL,  -- FK -> venues(id)
    record_type                    TEXT NOT NULL,
    player_id                      UUID,  -- FK -> players(id)
    team_id                        UUID,  -- FK -> teams(id)
    match_id                       UUID,  -- FK -> matches(id)
    value_numeric                  NUMERIC NOT NULL,
    value_display                  TEXT,
    achieved_on                    DATE,
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- -----------------------------------------------------------------------------
-- Content
-- -----------------------------------------------------------------------------

CREATE TABLE news_articles (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    league_id                      UUID,  -- FK -> leagues(id)
    season_id                      UUID,  -- FK -> seasons(id)
    slug                           TEXT NOT NULL,
    title                          TEXT NOT NULL,
    summary                        TEXT,
    cover_image_url                TEXT,
    category                       TEXT,
    author                         TEXT,
    body                           TEXT,
    status                         TEXT NOT NULL DEFAULT 'draft'::text,
    published_at                   TIMESTAMPTZ,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- -----------------------------------------------------------------------------
-- System
-- -----------------------------------------------------------------------------

CREATE TABLE stats_jobs (
    id                             UUID NOT NULL DEFAULT gen_random_uuid(),
    match_id                       UUID NOT NULL,  -- FK -> matches(id)
    started_at                     TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at                   TIMESTAMPTZ,
    status                         TEXT NOT NULL DEFAULT 'running'::text,
    error_message                  TEXT,
    duration_ms                    INTEGER,
    created_at                     TIMESTAMPTZ NOT NULL DEFAULT now()
);
