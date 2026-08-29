-- Implement ICC Formula I for DLS-affected matches in NRR calculation.
--
-- Formula I: In DLS matches, Team 1's batting figures are replaced with
-- (Team 2's DLS target - 1) runs in (Team 2's target overs) for NRR.
-- This applies to BOTH Team 1's batting and Team 2's bowling perspectives.
--
-- Also fixes absent-hurt all-out detection: when an innings ends before
-- full overs with < 10 wickets and the batting team lost (e.g. absent hurt),
-- treat as all-out and use maximum available overs for NRR.

-- Helper: convert cricket overs notation (numeric, e.g. 16.3 = 16 overs 3 balls) to total balls
CREATE OR REPLACE FUNCTION overs_to_balls(p_overs numeric) RETURNS int
LANGUAGE sql IMMUTABLE STRICT AS $$
  SELECT floor(p_overs)::int * 6 + round(mod(p_overs, 1) * 10)::int;
$$;

CREATE OR REPLACE FUNCTION refresh_team_points(p_season_id uuid, p_team_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_league_id uuid;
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

  -- Win/loss/tie/NR counts (unchanged)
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

  -- ═══ NRR BATTING: runs scored & effective balls faced ═══
  -- Formula I: for innings 1 of DLS matches, use (target-1) in target_overs
  -- Absent-hurt: if innings ended early, batting team lost, <10 wkts → all-out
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
        -- Formula I: DLS innings 1 → use Team 2's target overs
        WHEN i.innings_number = 1 AND m.method = 'D/L' AND inn2.target_overs IS NOT NULL
          THEN overs_to_balls(inn2.target_overs)
        -- All out (10 wickets)
        WHEN i.total_wickets >= 10
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs)
                 ELSE coalesce(m.overs, 20) * 6
               END
        -- Absent-hurt: innings ended before max overs, batting team lost
        WHEN i.total_balls < (
               CASE WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                    THEN overs_to_balls(i.target_overs)
                    ELSE coalesce(m.overs, 20) * 6
               END)
             AND m.winner_id IS NOT NULL
             AND i.batting_team_id <> m.winner_id
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs)
                 ELSE coalesce(m.overs, 20) * 6
               END
        -- Normal: actual balls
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

  -- ═══ NRR BOWLING: runs conceded & effective balls bowled ═══
  -- Same Formula I & absent-hurt logic from the opponent's batting perspective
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
          THEN overs_to_balls(inn2.target_overs)
        WHEN i.total_wickets >= 10
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs)
                 ELSE coalesce(m.overs, 20) * 6
               END
        WHEN i.total_balls < (
               CASE WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                    THEN overs_to_balls(i.target_overs)
                    ELSE coalesce(m.overs, 20) * 6
               END)
             AND m.winner_id IS NOT NULL
             AND i.batting_team_id <> m.winner_id
          THEN CASE
                 WHEN i.innings_number = 2 AND i.target_overs IS NOT NULL
                   THEN overs_to_balls(i.target_overs)
                 ELSE coalesce(m.overs, 20) * 6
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
              THEN v_runs_scored::numeric * 6 / v_eff_balls_faced ELSE 0 END)
         - (CASE WHEN v_eff_balls_bowled > 0
              THEN v_runs_conceded::numeric * 6 / v_eff_balls_bowled ELSE 0 END);

  -- Bonus points with absent-hurt detection (DLS excluded — reduced overs aren't absent hurt)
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
                       OR (inn.total_balls < coalesce(m.overs, 20) * 6
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * 6 / sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (inn.total_balls < coalesce(m.overs, 20) * 6
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END)
              ELSE 0 END
             FROM innings inn
             WHERE inn.match_id = m.id
               AND inn.batting_team_id = m.winner_id
               AND NOT inn.is_super_over
            ) AS winner_rr,
            (SELECT CASE WHEN sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (inn.total_balls < coalesce(m.overs, 20) * 6
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * 6 / sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (inn.total_balls < coalesce(m.overs, 20) * 6
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * 6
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
