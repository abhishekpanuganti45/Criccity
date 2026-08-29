-- ============================================================================
-- Competition Points System
-- Configurable per-season scoring rules. Falls back to league default when
-- no season-specific config exists.
-- ============================================================================

CREATE TABLE season_points_config (
  id                          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id                   uuid        NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  season_id                   uuid        REFERENCES seasons(id) ON DELETE CASCADE,
  win_points                  integer     NOT NULL DEFAULT 2,
  loss_points                 integer     NOT NULL DEFAULT 0,
  tie_points                  integer     NOT NULL DEFAULT 1,
  no_result_points            integer     NOT NULL DEFAULT 1,
  bonus_enabled               boolean     NOT NULL DEFAULT false,
  bonus_points                integer     NOT NULL DEFAULT 0,
  bonus_condition             text,
  tiebreakers                 jsonb       NOT NULL DEFAULT '["points","wins","net_run_rate"]',
  playoff_qualification_spots integer     NOT NULL DEFAULT 4,
  created_at                  timestamptz NOT NULL DEFAULT now(),
  updated_at                  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT valid_win_points       CHECK (win_points >= 0),
  CONSTRAINT valid_loss_points      CHECK (loss_points >= 0),
  CONSTRAINT valid_tie_points       CHECK (tie_points >= 0),
  CONSTRAINT valid_no_result_points CHECK (no_result_points >= 0),
  CONSTRAINT valid_bonus_points     CHECK (bonus_points >= 0),
  CONSTRAINT valid_qual_spots       CHECK (playoff_qualification_spots >= 0),
  CONSTRAINT bonus_needs_condition  CHECK (NOT bonus_enabled OR bonus_condition IS NOT NULL)
);

-- One config per league+season combo
CREATE UNIQUE INDEX idx_points_config_season
  ON season_points_config (league_id, season_id)
  WHERE season_id IS NOT NULL;

-- One default per league (season_id IS NULL)
CREATE UNIQUE INDEX idx_points_config_league_default
  ON season_points_config (league_id)
  WHERE season_id IS NULL;

-- Fast lookup by season
CREATE INDEX idx_points_config_season_id
  ON season_points_config (season_id)
  WHERE season_id IS NOT NULL;

-- RLS
ALTER TABLE season_points_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read" ON season_points_config FOR SELECT USING (true);

-- ============================================================================
-- Seed: SA20 2022/23 (the only existing season)
-- SA20 uses standard T20 league scoring: Win=2, Loss=0, Tie=1, NR=1
-- Tiebreakers: Points → Wins → NRR
-- Top 4 qualify for playoffs (2 semi-finals → final)
-- ============================================================================
INSERT INTO season_points_config (league_id, season_id, win_points, loss_points, tie_points, no_result_points, bonus_enabled, bonus_points, bonus_condition, tiebreakers, playoff_qualification_spots)
SELECT l.id, s.id, 2, 0, 1, 1, false, 0, NULL, '["points","wins","net_run_rate"]'::jsonb, 4
FROM leagues l JOIN seasons s ON s.league_id = l.id
WHERE l.slug = 'sa20' AND s.slug = '2023';

-- ============================================================================
-- League defaults for future seasons (no season_id = league-level default)
-- These are created when the league is ingested, or can be pre-seeded.
--
-- Standard T20 league scoring used by most leagues:
--   Win=2, Loss=0, Tie=1, NR=1, No bonus
--
-- Exceptions documented below:
--   BBL: Has "Bash Boost" bonus point (1pt for leading at 10-over mark)
--        bonus_enabled=true, bonus_points=1
--   The Hundred: Uses 100-ball format but standard W=2/L=0/T=1/NR=1
--   T20 Blast: Standard, though some seasons had bonus points
--
-- These defaults will be inserted when leagues are created during ingestion.
-- The ingestion code will call ensure_season_points_config() after creating
-- a season to auto-provision the config.
-- ============================================================================

-- ============================================================================
-- Updated refresh_team_points: reads scoring rules from season_points_config
-- Falls back to standard (2/0/1/1) if no config exists.
-- ============================================================================
CREATE OR REPLACE FUNCTION refresh_team_points(p_season_id uuid, p_team_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_league_id uuid;
  v_win_pts int := 2;
  v_loss_pts int := 0;
  v_tie_pts int := 1;
  v_nr_pts int := 1;
  v_played int; v_won int; v_lost int; v_tied int; v_nr int; v_points int;
  v_runs_scored int; v_balls_faced int; v_runs_conceded int; v_balls_bowled int; v_nrr numeric;
  v_tiebreakers jsonb;
BEGIN
  -- Look up league for fallback
  SELECT league_id INTO v_league_id FROM seasons WHERE id = p_season_id;

  -- Load points config: season-specific first, then league default
  SELECT c.win_points, c.loss_points, c.tie_points, c.no_result_points, c.tiebreakers
  INTO v_win_pts, v_loss_pts, v_tie_pts, v_nr_pts, v_tiebreakers
  FROM season_points_config c
  WHERE (c.season_id = p_season_id)
     OR (c.league_id = v_league_id AND c.season_id IS NULL)
  ORDER BY c.season_id IS NULL  -- season-specific wins over league default
  LIMIT 1;

  -- Fallback defaults if no config found
  IF v_win_pts IS NULL THEN
    v_win_pts := 2; v_loss_pts := 0; v_tie_pts := 1; v_nr_pts := 1;
    v_tiebreakers := '["points","wins","net_run_rate"]'::jsonb;
  END IF;

  -- Count match outcomes (league stage only: stage IS NULL)
  SELECT
    count(*),
    count(*) filter (WHERE m.winner_id = p_team_id),
    count(*) filter (WHERE m.result_type = 'normal' AND m.winner_id IS NOT NULL AND m.winner_id <> p_team_id),
    count(*) filter (WHERE m.result_type = 'tie'),
    count(*) filter (WHERE m.result_type = 'no_result')
  INTO v_played, v_won, v_lost, v_tied, v_nr
  FROM matches m
  WHERE m.season_id = p_season_id AND m.status = 'completed'
    AND (m.team_a_id = p_team_id OR m.team_b_id = p_team_id)
    AND m.stage IS NULL;

  -- NRR numerators (league stage only)
  SELECT coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0)
  INTO v_runs_scored, v_balls_faced
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.batting_team_id = p_team_id
    AND m.stage IS NULL;

  SELECT coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0)
  INTO v_runs_conceded, v_balls_bowled
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.bowling_team_id = p_team_id
    AND m.stage IS NULL;

  -- Calculate NRR and points from config
  v_nrr := (CASE WHEN v_balls_faced > 0 THEN v_runs_scored::numeric * 6 / v_balls_faced ELSE 0 END)
         - (CASE WHEN v_balls_bowled > 0 THEN v_runs_conceded::numeric * 6 / v_balls_bowled ELSE 0 END);
  v_points := v_won * v_win_pts + v_lost * v_loss_pts + v_tied * v_tie_pts + v_nr * v_nr_pts;

  -- Upsert standings row
  IF v_played = 0 THEN
    DELETE FROM season_points_table WHERE season_id = p_season_id AND team_id = p_team_id;
  ELSE
    INSERT INTO season_points_table (
      season_id, team_id, played, won, lost, tied, no_result, points,
      runs_scored, balls_faced, runs_conceded, balls_bowled, net_run_rate, updated_at
    ) VALUES (
      p_season_id, p_team_id, v_played, v_won, v_lost, v_tied, v_nr, v_points,
      v_runs_scored, v_balls_faced, v_runs_conceded, v_balls_bowled, round(v_nrr, 3), now()
    )
    ON CONFLICT (season_id, team_id) DO UPDATE SET
      played = excluded.played, won = excluded.won, lost = excluded.lost, tied = excluded.tied,
      no_result = excluded.no_result, points = excluded.points,
      runs_scored = excluded.runs_scored, balls_faced = excluded.balls_faced,
      runs_conceded = excluded.runs_conceded, balls_bowled = excluded.balls_bowled,
      net_run_rate = excluded.net_run_rate, updated_at = now();
  END IF;

  -- Rank teams using tiebreaker order from config
  -- Supports common patterns: points→wins→nrr, points→nrr, points→wins→nrr→matches
  UPDATE season_points_table spt SET position = ranked.rn
  FROM (
    SELECT team_id, row_number() OVER (
      ORDER BY
        points DESC,
        CASE WHEN v_tiebreakers @> '"wins"' THEN won ELSE 0 END DESC,
        net_run_rate DESC
    ) AS rn
    FROM season_points_table WHERE season_id = p_season_id
  ) ranked
  WHERE spt.season_id = p_season_id AND spt.team_id = ranked.team_id;
END;
$$;

-- ============================================================================
-- Helper: ensure a points config exists for a season.
-- Called by ingestion after creating a season row.
-- Creates a season-specific config copying from league default, or uses
-- standard T20 defaults if no league default exists.
-- ============================================================================
CREATE OR REPLACE FUNCTION ensure_season_points_config(p_season_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_league_id uuid;
  v_exists boolean;
BEGIN
  SELECT league_id INTO v_league_id FROM seasons WHERE id = p_season_id;
  IF v_league_id IS NULL THEN RETURN; END IF;

  SELECT EXISTS(SELECT 1 FROM season_points_config WHERE season_id = p_season_id) INTO v_exists;
  IF v_exists THEN RETURN; END IF;

  INSERT INTO season_points_config (
    league_id, season_id, win_points, loss_points, tie_points, no_result_points,
    bonus_enabled, bonus_points, bonus_condition, tiebreakers, playoff_qualification_spots
  )
  SELECT
    v_league_id, p_season_id,
    coalesce(d.win_points, 2), coalesce(d.loss_points, 0),
    coalesce(d.tie_points, 1), coalesce(d.no_result_points, 1),
    coalesce(d.bonus_enabled, false), coalesce(d.bonus_points, 0),
    d.bonus_condition,
    coalesce(d.tiebreakers, '["points","wins","net_run_rate"]'::jsonb),
    coalesce(d.playoff_qualification_spots, 4)
  FROM (
    SELECT * FROM season_points_config WHERE league_id = v_league_id AND season_id IS NULL
    LIMIT 1
  ) d
  RIGHT JOIN (SELECT 1) dummy ON true;
END;
$$;
