-- Make CricCity balls-per-over aware for The Hundred (100-ball, 5-ball overs).
--
-- Changes:
-- 1. Add '100b' to format CHECK constraints on leagues and matches
-- 2. Add balls_per_over to innings and innings_bowling_entries (for generated columns)
-- 3. Recreate generated columns using balls_per_over instead of hardcoded 6
-- 4. Update overs_to_balls() to accept balls_per_over parameter
-- 5. Update refresh_team_points with balls_per_over-aware NRR
-- 6. Update refresh_player_bowling_stats (season/league/career) economy
-- 7. Update refresh_team_season_statistics run rate/economy
-- 8. Update refresh_match_statistics innings run rates
--
-- Safety: existing leagues all have balls_per_over=6 (the default),
-- so all formulas produce identical results for existing data.

-- ════════════════════════════════════════════════════════════════
-- 1. Add '100b' to format CHECK constraints
-- ════════════════════════════════════════════════════════════════

ALTER TABLE leagues DROP CONSTRAINT IF EXISTS leagues_format_check;
ALTER TABLE leagues ADD CONSTRAINT leagues_format_check
  CHECK (format IN ('T20', 'ODI', '100b'));

ALTER TABLE matches DROP CONSTRAINT IF EXISTS matches_format_check;
ALTER TABLE matches ADD CONSTRAINT matches_format_check
  CHECK (format IN ('T20', 'ODI', '100b'));

-- ════════════════════════════════════════════════════════════════
-- 2. Add balls_per_over to innings and innings_bowling_entries
-- ════════════════════════════════════════════════════════════════

ALTER TABLE innings ADD COLUMN IF NOT EXISTS balls_per_over smallint NOT NULL DEFAULT 6;
ALTER TABLE innings_bowling_entries ADD COLUMN IF NOT EXISTS balls_per_over smallint NOT NULL DEFAULT 6;

-- Backfill innings.balls_per_over from matches
UPDATE innings i SET balls_per_over = m.balls_per_over
FROM matches m WHERE i.match_id = m.id AND m.balls_per_over IS NOT NULL AND m.balls_per_over <> 6;

-- Backfill innings_bowling_entries.balls_per_over from matches via innings
UPDATE innings_bowling_entries be SET balls_per_over = m.balls_per_over
FROM innings i JOIN matches m ON m.id = i.match_id
WHERE be.innings_id = i.id AND m.balls_per_over IS NOT NULL AND m.balls_per_over <> 6;

-- ════════════════════════════════════════════════════════════════
-- 3. Recreate generated columns with balls_per_over
-- ════════════════════════════════════════════════════════════════

-- innings.total_overs_display
ALTER TABLE innings DROP COLUMN IF EXISTS total_overs_display;
ALTER TABLE innings ADD COLUMN total_overs_display text GENERATED ALWAYS AS (
  (total_balls / balls_per_over)::text || '.' || (total_balls % balls_per_over)::text
) STORED;

-- innings_bowling_entries.overs_display
ALTER TABLE innings_bowling_entries DROP COLUMN IF EXISTS overs_display;
ALTER TABLE innings_bowling_entries ADD COLUMN overs_display text GENERATED ALWAYS AS (
  (balls_bowled / balls_per_over)::text || '.' || (balls_bowled % balls_per_over)::text
) STORED;

-- innings_bowling_entries.economy
ALTER TABLE innings_bowling_entries DROP COLUMN IF EXISTS economy;
ALTER TABLE innings_bowling_entries ADD COLUMN economy numeric(6,2) GENERATED ALWAYS AS (
  CASE WHEN balls_bowled > 0 THEN round(runs_conceded * balls_per_over::numeric / balls_bowled, 2) ELSE NULL END
) STORED;

-- ════════════════════════════════════════════════════════════════
-- 4. Update overs_to_balls() helper with optional bpo parameter
-- ════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION overs_to_balls(p_overs numeric, p_bpo int DEFAULT 6) RETURNS int
LANGUAGE sql IMMUTABLE STRICT AS $$
  SELECT floor(p_overs)::int * p_bpo + round(mod(p_overs, 1) * 10)::int;
$$;

-- ════════════════════════════════════════════════════════════════
-- 5. Update refresh_team_points with balls_per_over-aware NRR
-- ════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION refresh_team_points(p_season_id uuid, p_team_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_league_id uuid;
  v_bpo int := 6;
  v_win_pts int := 2;
  v_loss_pts int := 0;
  v_tie_pts int := 1;
  v_nr_pts int := 1;
  v_bonus_enabled boolean := false;
  v_bonus_pts int := 0;
  v_played int; v_won int; v_lost int; v_tied int; v_nr int;
  v_points int; v_bonus_total int := 0;
  v_runs_scored int; v_eff_balls_faced numeric;
  v_runs_conceded int; v_eff_balls_bowled numeric;
  v_nrr numeric;
  v_tiebreakers jsonb;
BEGIN
  SELECT league_id INTO v_league_id FROM seasons WHERE id = p_season_id;

  -- Get balls_per_over from any match in this season (all same within a season)
  SELECT COALESCE(m.balls_per_over, 6) INTO v_bpo
  FROM matches m WHERE m.season_id = p_season_id LIMIT 1;

  SELECT c.win_points, c.loss_points, c.tie_points, c.no_result_points,
         c.bonus_enabled, c.bonus_points, c.tiebreakers
  INTO v_win_pts, v_loss_pts, v_tie_pts, v_nr_pts,
       v_bonus_enabled, v_bonus_pts, v_tiebreakers
  FROM season_points_config c
  WHERE (c.season_id = p_season_id)
     OR (c.league_id = v_league_id AND c.season_id IS NULL)
  ORDER BY c.season_id IS NULL
  LIMIT 1;

  IF v_win_pts IS NULL THEN
    v_win_pts := 2; v_loss_pts := 0; v_tie_pts := 1; v_nr_pts := 1;
    v_bonus_enabled := false; v_bonus_pts := 0;
    v_tiebreakers := '["points","wins","net_run_rate"]'::jsonb;
  END IF;

  SELECT
    count(*),
    count(*) filter (WHERE m.winner_id = p_team_id),
    count(*) filter (
      WHERE m.winner_id IS NOT NULL
        AND m.winner_id <> p_team_id
        AND m.result_type IN ('normal', 'tie')
    ),
    count(*) filter (WHERE m.result_type = 'tie' AND m.winner_id IS NULL),
    count(*) filter (WHERE m.result_type = 'no_result')
  INTO v_played, v_won, v_lost, v_tied, v_nr
  FROM matches m
  WHERE m.season_id = p_season_id AND m.status = 'completed'
    AND (m.team_a_id = p_team_id OR m.team_b_id = p_team_id)
    AND m.stage = 'league';

  -- NRR BATTING: runs scored & effective balls faced
  SELECT
    coalesce(sum(
      CASE
        WHEN i.innings_number = 1 AND m.method = 'D/L' AND inn2.target_runs IS NOT NULL
          THEN inn2.target_runs - 1
        ELSE i.total_runs
      END
    ), 0),
    coalesce(sum(
      CASE
        WHEN i.innings_number = 1 AND m.method = 'D/L' AND inn2.target_overs IS NOT NULL
          THEN overs_to_balls(inn2.target_overs, v_bpo)
        WHEN i.total_wickets >= 10
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs, v_bpo)
                 ELSE coalesce(m.overs, 20) * v_bpo
               END
        WHEN i.total_balls < (
               CASE WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                    THEN overs_to_balls(i.target_overs, v_bpo)
                    ELSE coalesce(m.overs, 20) * v_bpo
               END)
             AND m.winner_id IS NOT NULL
             AND i.batting_team_id <> m.winner_id
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs, v_bpo)
                 ELSE coalesce(m.overs, 20) * v_bpo
               END
        ELSE i.total_balls
      END
    ), 0)
  INTO v_runs_scored, v_eff_balls_faced
  FROM innings i
  JOIN matches m ON m.id = i.match_id
  LEFT JOIN innings inn2 ON inn2.match_id = m.id
                        AND inn2.innings_number = 2
                        AND NOT inn2.is_super_over
  WHERE m.season_id = p_season_id AND m.status = 'completed'
    AND i.batting_team_id = p_team_id AND NOT i.is_super_over
    AND m.stage = 'league'
    AND m.result_type <> 'no_result';

  -- NRR BOWLING: runs conceded & effective balls bowled
  SELECT
    coalesce(sum(
      CASE
        WHEN i.innings_number = 1 AND m.method = 'D/L' AND inn2.target_runs IS NOT NULL
          THEN inn2.target_runs - 1
        ELSE i.total_runs
      END
    ), 0),
    coalesce(sum(
      CASE
        WHEN i.innings_number = 1 AND m.method = 'D/L' AND inn2.target_overs IS NOT NULL
          THEN overs_to_balls(inn2.target_overs, v_bpo)
        WHEN i.total_wickets >= 10
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs, v_bpo)
                 ELSE coalesce(m.overs, 20) * v_bpo
               END
        WHEN i.total_balls < (
               CASE WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                    THEN overs_to_balls(i.target_overs, v_bpo)
                    ELSE coalesce(m.overs, 20) * v_bpo
               END)
             AND m.winner_id IS NOT NULL
             AND i.batting_team_id <> m.winner_id
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs, v_bpo)
                 ELSE coalesce(m.overs, 20) * v_bpo
               END
        ELSE i.total_balls
      END
    ), 0)
  INTO v_runs_conceded, v_eff_balls_bowled
  FROM innings i
  JOIN matches m ON m.id = i.match_id
  LEFT JOIN innings inn2 ON inn2.match_id = m.id
                        AND inn2.innings_number = 2
                        AND NOT inn2.is_super_over
  WHERE m.season_id = p_season_id AND m.status = 'completed'
    AND i.bowling_team_id = p_team_id AND NOT i.is_super_over
    AND m.stage = 'league'
    AND m.result_type <> 'no_result';

  v_nrr := (CASE WHEN v_eff_balls_faced > 0
              THEN v_runs_scored::numeric * v_bpo / v_eff_balls_faced ELSE 0 END)
         - (CASE WHEN v_eff_balls_bowled > 0
              THEN v_runs_conceded::numeric * v_bpo / v_eff_balls_bowled ELSE 0 END);

  -- Bonus points
  IF v_bonus_enabled AND v_bonus_pts > 0 THEN
    SELECT count(*) INTO v_bonus_total
    FROM matches m
    WHERE m.season_id = p_season_id
      AND m.status = 'completed'
      AND m.stage = 'league'
      AND m.winner_id = p_team_id
      AND m.result_type = 'normal'
      AND EXISTS (
        SELECT 1 FROM (
          SELECT
            (SELECT CASE WHEN sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (inn.total_balls < coalesce(m.overs, 20) * v_bpo
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * v_bpo
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * v_bpo / sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (inn.total_balls < coalesce(m.overs, 20) * v_bpo
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * v_bpo
                  ELSE inn.total_balls END)
              ELSE 0 END
             FROM innings inn
             WHERE inn.match_id = m.id
               AND inn.batting_team_id = m.winner_id
               AND NOT inn.is_super_over
            ) AS winner_rr,
            (SELECT CASE WHEN sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (inn.total_balls < coalesce(m.overs, 20) * v_bpo
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * v_bpo
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * v_bpo / sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (inn.total_balls < coalesce(m.overs, 20) * v_bpo
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * v_bpo
                  ELSE inn.total_balls END)
              ELSE 0 END
             FROM innings inn
             WHERE inn.match_id = m.id
               AND inn.batting_team_id <> m.winner_id
               AND NOT inn.is_super_over
            ) AS opposition_rr
        ) rates
        WHERE rates.winner_rr >= rates.opposition_rr * 1.25
      );
  END IF;

  v_points := v_won * v_win_pts + v_lost * v_loss_pts + v_tied * v_tie_pts + v_nr * v_nr_pts
            + v_bonus_total * v_bonus_pts;

  IF v_played = 0 THEN
    DELETE FROM season_points_table WHERE season_id = p_season_id AND team_id = p_team_id;
  ELSE
    INSERT INTO season_points_table (
      season_id, team_id, played, won, lost, tied, no_result, points, bonus_points,
      runs_scored, balls_faced, runs_conceded, balls_bowled, net_run_rate, updated_at
    ) VALUES (
      p_season_id, p_team_id, v_played, v_won, v_lost, v_tied, v_nr, v_points, v_bonus_total,
      v_runs_scored, v_eff_balls_faced::int, v_runs_conceded, v_eff_balls_bowled::int,
      round(v_nrr, 3), now()
    )
    ON CONFLICT (season_id, team_id) DO UPDATE SET
      played = excluded.played, won = excluded.won, lost = excluded.lost, tied = excluded.tied,
      no_result = excluded.no_result, points = excluded.points, bonus_points = excluded.bonus_points,
      runs_scored = excluded.runs_scored, balls_faced = excluded.balls_faced,
      runs_conceded = excluded.runs_conceded, balls_bowled = excluded.balls_bowled,
      net_run_rate = excluded.net_run_rate, updated_at = now();
  END IF;

  UPDATE season_points_table spt SET position = ranked.rn
  FROM (
    SELECT team_id, row_number() OVER (
      ORDER BY
        points DESC,
        CASE WHEN v_tiebreakers @> '"bonus_points"' THEN bonus_points ELSE 0 END DESC,
        CASE WHEN v_tiebreakers @> '"wins"' THEN won ELSE 0 END DESC,
        net_run_rate DESC
    ) AS rn
    FROM season_points_table WHERE season_id = p_season_id
  ) ranked
  WHERE spt.season_id = p_season_id AND spt.team_id = ranked.team_id;
END;
$$;

-- ════════════════════════════════════════════════════════════════
-- 6. Update bowling stats functions with balls_per_over-aware economy
-- ════════════════════════════════════════════════════════════════

-- Season-level bowling stats: use season's balls_per_over
CREATE OR REPLACE FUNCTION refresh_player_bowling_stats(p_season_id uuid, p_player_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE v_best_wkts integer; v_best_runs integer; v_bpo int;
BEGIN
  SELECT COALESCE(m.balls_per_over, 6) INTO v_bpo
  FROM matches m WHERE m.season_id = p_season_id LIMIT 1;

  SELECT be.wickets, be.runs_conceded INTO v_best_wkts, v_best_runs
  FROM innings_bowling_entries be JOIN innings i ON i.id = be.innings_id JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND be.player_id = p_player_id AND m.status = 'completed'
  ORDER BY be.wickets DESC, be.runs_conceded ASC LIMIT 1;

  INSERT INTO player_season_bowling_stats (
    season_id, player_id, team_id, matches, innings, balls_bowled, runs_conceded, wickets,
    best_bowling_wickets, best_bowling_runs, four_wicket_hauls, five_wicket_hauls, average, economy, updated_at
  )
  SELECT
    p_season_id, p_player_id,
    (SELECT team_id FROM season_squads WHERE season_id = p_season_id AND player_id = p_player_id LIMIT 1),
    count(DISTINCT m.id), count(*),
    coalesce(sum(be.balls_bowled), 0), coalesce(sum(be.runs_conceded), 0), coalesce(sum(be.wickets), 0),
    v_best_wkts, v_best_runs,
    count(*) FILTER (WHERE be.wickets = 4), count(*) FILTER (WHERE be.wickets >= 5),
    CASE WHEN sum(be.wickets) > 0 THEN round(sum(be.runs_conceded)::numeric / sum(be.wickets), 2) ELSE NULL END,
    CASE WHEN sum(be.balls_bowled) > 0 THEN round(sum(be.runs_conceded)::numeric * v_bpo / sum(be.balls_bowled), 2) ELSE NULL END,
    now()
  FROM innings_bowling_entries be
  JOIN innings i ON i.id = be.innings_id
  JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND be.player_id = p_player_id AND m.status = 'completed'
  GROUP BY 1, 2
  ON CONFLICT (season_id, player_id) DO UPDATE SET
    team_id = excluded.team_id, matches = excluded.matches, innings = excluded.innings,
    balls_bowled = excluded.balls_bowled, runs_conceded = excluded.runs_conceded, wickets = excluded.wickets,
    best_bowling_wickets = excluded.best_bowling_wickets, best_bowling_runs = excluded.best_bowling_runs,
    four_wicket_hauls = excluded.four_wicket_hauls, five_wicket_hauls = excluded.five_wicket_hauls,
    average = excluded.average, economy = excluded.economy, updated_at = now();

  DELETE FROM player_season_bowling_stats
  WHERE season_id = p_season_id AND player_id = p_player_id
    AND NOT EXISTS (
      SELECT 1 FROM innings_bowling_entries be JOIN innings i ON i.id = be.innings_id JOIN matches m ON m.id = i.match_id
      WHERE m.season_id = p_season_id AND be.player_id = p_player_id AND m.status = 'completed'
    );
END;
$$;

-- League-level bowling stats: use league's balls_per_over
CREATE OR REPLACE FUNCTION refresh_player_league_bowling_stats(p_league_id uuid, p_player_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE v_best_wkts integer; v_best_runs integer; v_bpo int;
BEGIN
  SELECT COALESCE(m.balls_per_over, 6) INTO v_bpo
  FROM matches m WHERE m.league_id = p_league_id LIMIT 1;

  SELECT be.wickets, be.runs_conceded INTO v_best_wkts, v_best_runs
  FROM innings_bowling_entries be JOIN innings i ON i.id = be.innings_id JOIN matches m ON m.id = i.match_id
  WHERE m.league_id = p_league_id AND be.player_id = p_player_id AND m.status = 'completed'
  ORDER BY be.wickets DESC, be.runs_conceded ASC LIMIT 1;

  INSERT INTO player_league_bowling_stats (
    league_id, player_id, matches, innings, balls_bowled, runs_conceded, wickets,
    best_bowling_wickets, best_bowling_runs, four_wicket_hauls, five_wicket_hauls, average, economy, updated_at
  )
  SELECT
    p_league_id, p_player_id,
    count(DISTINCT m.id), count(*),
    coalesce(sum(be.balls_bowled), 0), coalesce(sum(be.runs_conceded), 0), coalesce(sum(be.wickets), 0),
    v_best_wkts, v_best_runs,
    count(*) FILTER (WHERE be.wickets = 4), count(*) FILTER (WHERE be.wickets >= 5),
    CASE WHEN sum(be.wickets) > 0 THEN round(sum(be.runs_conceded)::numeric / sum(be.wickets), 2) ELSE NULL END,
    CASE WHEN sum(be.balls_bowled) > 0 THEN round(sum(be.runs_conceded)::numeric * v_bpo / sum(be.balls_bowled), 2) ELSE NULL END,
    now()
  FROM innings_bowling_entries be
  JOIN innings i ON i.id = be.innings_id
  JOIN matches m ON m.id = i.match_id
  WHERE m.league_id = p_league_id AND be.player_id = p_player_id AND m.status = 'completed'
  GROUP BY 1, 2
  ON CONFLICT (league_id, player_id) DO UPDATE SET
    matches = excluded.matches, innings = excluded.innings,
    balls_bowled = excluded.balls_bowled, runs_conceded = excluded.runs_conceded, wickets = excluded.wickets,
    best_bowling_wickets = excluded.best_bowling_wickets, best_bowling_runs = excluded.best_bowling_runs,
    four_wicket_hauls = excluded.four_wicket_hauls, five_wicket_hauls = excluded.five_wicket_hauls,
    average = excluded.average, economy = excluded.economy, updated_at = now();

  DELETE FROM player_league_bowling_stats
  WHERE league_id = p_league_id AND player_id = p_player_id
    AND NOT EXISTS (
      SELECT 1 FROM innings_bowling_entries be JOIN innings i ON i.id = be.innings_id JOIN matches m ON m.id = i.match_id
      WHERE m.league_id = p_league_id AND be.player_id = p_player_id AND m.status = 'completed'
    );
END;
$$;

-- Career-level bowling stats: use per-match balls_per_over via weighted calculation
CREATE OR REPLACE FUNCTION refresh_player_career_bowling_stats(p_player_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE v_best_wkts integer; v_best_runs integer;
        v_total_overs numeric; v_total_runs_conceded int; v_economy numeric;
BEGIN
  SELECT be.wickets, be.runs_conceded INTO v_best_wkts, v_best_runs
  FROM innings_bowling_entries be JOIN innings i ON i.id = be.innings_id JOIN matches m ON m.id = i.match_id
  WHERE be.player_id = p_player_id AND m.status = 'completed'
  ORDER BY be.wickets DESC, be.runs_conceded ASC LIMIT 1;

  -- Compute total overs correctly across different formats
  SELECT coalesce(sum(be.balls_bowled::numeric / coalesce(m.balls_per_over, 6)), 0),
         coalesce(sum(be.runs_conceded), 0)
  INTO v_total_overs, v_total_runs_conceded
  FROM innings_bowling_entries be
  JOIN innings i ON i.id = be.innings_id
  JOIN matches m ON m.id = i.match_id
  WHERE be.player_id = p_player_id AND m.status = 'completed';

  v_economy := CASE WHEN v_total_overs > 0 THEN round(v_total_runs_conceded::numeric / v_total_overs, 2) ELSE NULL END;

  INSERT INTO player_career_bowling_stats (
    player_id, matches, innings, balls_bowled, runs_conceded, wickets,
    best_bowling_wickets, best_bowling_runs, four_wicket_hauls, five_wicket_hauls, average, economy, updated_at
  )
  SELECT
    p_player_id,
    count(DISTINCT m.id), count(*),
    coalesce(sum(be.balls_bowled), 0), coalesce(sum(be.runs_conceded), 0), coalesce(sum(be.wickets), 0),
    v_best_wkts, v_best_runs,
    count(*) FILTER (WHERE be.wickets = 4), count(*) FILTER (WHERE be.wickets >= 5),
    CASE WHEN sum(be.wickets) > 0 THEN round(sum(be.runs_conceded)::numeric / sum(be.wickets), 2) ELSE NULL END,
    v_economy,
    now()
  FROM innings_bowling_entries be
  JOIN innings i ON i.id = be.innings_id
  JOIN matches m ON m.id = i.match_id
  WHERE be.player_id = p_player_id AND m.status = 'completed'
  GROUP BY 1
  ON CONFLICT (player_id) DO UPDATE SET
    matches = excluded.matches, innings = excluded.innings,
    balls_bowled = excluded.balls_bowled, runs_conceded = excluded.runs_conceded, wickets = excluded.wickets,
    best_bowling_wickets = excluded.best_bowling_wickets, best_bowling_runs = excluded.best_bowling_runs,
    four_wicket_hauls = excluded.four_wicket_hauls, five_wicket_hauls = excluded.five_wicket_hauls,
    average = excluded.average, economy = excluded.economy, updated_at = now();
END;
$$;

-- ════════════════════════════════════════════════════════════════
-- 7. Update refresh_team_season_statistics with balls_per_over
-- ════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION refresh_team_season_statistics(p_season_id uuid, p_team_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_bpo int;
  v_highest int; v_highest_match uuid; v_lowest int; v_lowest_match uuid;
  v_sixes int; v_fours int; v_wickets int;
  v_runs_scored int; v_balls_faced int; v_runs_conceded int; v_balls_bowled int;
  v_run_rate numeric; v_economy numeric; v_has_data boolean;
BEGIN
  SELECT COALESCE(m.balls_per_over, 6) INTO v_bpo
  FROM matches m WHERE m.season_id = p_season_id LIMIT 1;

  SELECT i.total_runs, m.id INTO v_highest, v_highest_match
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.batting_team_id = p_team_id
  ORDER BY i.total_runs DESC LIMIT 1;

  SELECT i.total_runs, m.id INTO v_lowest, v_lowest_match
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.batting_team_id = p_team_id
  ORDER BY i.total_runs ASC LIMIT 1;

  SELECT coalesce(sum(be.sixes), 0), coalesce(sum(be.fours), 0) INTO v_sixes, v_fours
  FROM innings_batting_entries be JOIN innings i ON i.id = be.innings_id JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.batting_team_id = p_team_id;

  SELECT coalesce(sum(bo.wickets), 0) INTO v_wickets
  FROM innings_bowling_entries bo JOIN innings i ON i.id = bo.innings_id JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.bowling_team_id = p_team_id;

  SELECT coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0) INTO v_runs_scored, v_balls_faced
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.batting_team_id = p_team_id;

  SELECT coalesce(sum(i.total_runs), 0), coalesce(sum(i.total_balls), 0) INTO v_runs_conceded, v_balls_bowled
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed' AND i.bowling_team_id = p_team_id;

  v_run_rate := CASE WHEN v_balls_faced > 0 THEN round(v_runs_scored::numeric * v_bpo / v_balls_faced, 2) ELSE NULL END;
  v_economy := CASE WHEN v_balls_bowled > 0 THEN round(v_runs_conceded::numeric * v_bpo / v_balls_bowled, 2) ELSE NULL END;

  SELECT EXISTS(
    SELECT 1 FROM matches WHERE season_id = p_season_id AND status = 'completed' AND (team_a_id = p_team_id OR team_b_id = p_team_id)
  ) INTO v_has_data;

  IF NOT v_has_data THEN
    DELETE FROM team_season_statistics WHERE season_id = p_season_id AND team_id = p_team_id;
  ELSE
    INSERT INTO team_season_statistics (
      season_id, team_id, highest_total, highest_total_match_id, lowest_total, lowest_total_match_id,
      total_sixes, total_fours, total_wickets_taken, average_run_rate, average_economy, updated_at
    ) VALUES (
      p_season_id, p_team_id, v_highest, v_highest_match, v_lowest, v_lowest_match,
      v_sixes, v_fours, v_wickets, v_run_rate, v_economy, now()
    )
    ON CONFLICT (season_id, team_id) DO UPDATE SET
      highest_total = excluded.highest_total, highest_total_match_id = excluded.highest_total_match_id,
      lowest_total = excluded.lowest_total, lowest_total_match_id = excluded.lowest_total_match_id,
      total_sixes = excluded.total_sixes, total_fours = excluded.total_fours,
      total_wickets_taken = excluded.total_wickets_taken,
      average_run_rate = excluded.average_run_rate, average_economy = excluded.average_economy, updated_at = now();
  END IF;
END;
$$;

-- ════════════════════════════════════════════════════════════════
-- 8. Update refresh_match_statistics with balls_per_over
-- ════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION refresh_match_statistics(p_match_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_bpo int;
  v_i1_runs int; v_i1_balls int; v_i1_extras int;
  v_i2_runs int; v_i2_balls int; v_i2_extras int;
  v_i1_fours int; v_i1_sixes int; v_i2_fours int; v_i2_sixes int;
  v_p_runs int; v_p_balls int; v_p_wicket smallint; v_p_a uuid; v_p_b uuid;
BEGIN
  SELECT COALESCE(m.balls_per_over, 6) INTO v_bpo FROM matches m WHERE m.id = p_match_id;

  SELECT total_runs, total_balls, byes + leg_byes + wides + no_balls + penalty_runs
  INTO v_i1_runs, v_i1_balls, v_i1_extras
  FROM innings WHERE match_id = p_match_id AND innings_number = 1;

  SELECT total_runs, total_balls, byes + leg_byes + wides + no_balls + penalty_runs
  INTO v_i2_runs, v_i2_balls, v_i2_extras
  FROM innings WHERE match_id = p_match_id AND innings_number = 2;

  SELECT coalesce(sum(be.fours), 0), coalesce(sum(be.sixes), 0) INTO v_i1_fours, v_i1_sixes
  FROM innings_batting_entries be JOIN innings i ON i.id = be.innings_id
  WHERE i.match_id = p_match_id AND i.innings_number = 1;

  SELECT coalesce(sum(be.fours), 0), coalesce(sum(be.sixes), 0) INTO v_i2_fours, v_i2_sixes
  FROM innings_batting_entries be JOIN innings i ON i.id = be.innings_id
  WHERE i.match_id = p_match_id AND i.innings_number = 2;

  SELECT ip.runs, ip.balls, ip.wicket_number, ip.batter_a_id, ip.batter_b_id
  INTO v_p_runs, v_p_balls, v_p_wicket, v_p_a, v_p_b
  FROM innings_partnerships ip JOIN innings i ON i.id = ip.innings_id
  WHERE i.match_id = p_match_id
  ORDER BY ip.runs DESC LIMIT 1;

  INSERT INTO match_statistics (
    match_id, innings_1_run_rate, innings_2_run_rate, innings_1_extras, innings_2_extras,
    innings_1_fours, innings_1_sixes, innings_2_fours, innings_2_sixes,
    highest_partnership_runs, highest_partnership_balls, highest_partnership_wicket,
    highest_partnership_batter_a_id, highest_partnership_batter_b_id, updated_at
  ) VALUES (
    p_match_id,
    CASE WHEN v_i1_balls > 0 THEN round(v_i1_runs::numeric * v_bpo / v_i1_balls, 2) ELSE NULL END,
    CASE WHEN v_i2_balls > 0 THEN round(v_i2_runs::numeric * v_bpo / v_i2_balls, 2) ELSE NULL END,
    v_i1_extras, v_i2_extras, v_i1_fours, v_i1_sixes, v_i2_fours, v_i2_sixes,
    v_p_runs, v_p_balls, v_p_wicket, v_p_a, v_p_b, now()
  )
  ON CONFLICT (match_id) DO UPDATE SET
    innings_1_run_rate = excluded.innings_1_run_rate, innings_2_run_rate = excluded.innings_2_run_rate,
    innings_1_extras = excluded.innings_1_extras, innings_2_extras = excluded.innings_2_extras,
    innings_1_fours = excluded.innings_1_fours, innings_1_sixes = excluded.innings_1_sixes,
    innings_2_fours = excluded.innings_2_fours, innings_2_sixes = excluded.innings_2_sixes,
    highest_partnership_runs = excluded.highest_partnership_runs, highest_partnership_balls = excluded.highest_partnership_balls,
    highest_partnership_wicket = excluded.highest_partnership_wicket,
    highest_partnership_batter_a_id = excluded.highest_partnership_batter_a_id,
    highest_partnership_batter_b_id = excluded.highest_partnership_batter_b_id, updated_at = now();
END;
$$;
