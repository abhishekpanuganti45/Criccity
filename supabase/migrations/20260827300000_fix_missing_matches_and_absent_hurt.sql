-- Fix two ILT20 issues:
-- 1. Insert missing abandoned matches 16 (GG vs ADKR, 2023-01-25) and 18 (GG vs ME, 2023-01-27)
-- 2. Add league-configurable absent_hurt_as_allout flag to season_points_config
--    SA20 = true (validated correct), ILT20 = false (absent-hurt heuristic gives wrong NRR)

-- ═══════════════════════════════════════════════════════════════════════════
-- Part 1: Add absent_hurt_as_allout column
-- ═══════════════════════════════════════════════════════════════════════════

ALTER TABLE season_points_config
  ADD COLUMN IF NOT EXISTS absent_hurt_as_allout boolean NOT NULL DEFAULT false;

-- SA20 uses absent-hurt → all-out for NRR (validated against official standings)
UPDATE season_points_config
SET absent_hurt_as_allout = true
WHERE league_id = (SELECT id FROM leagues WHERE slug = 'sa20');

-- ILT20 does NOT use absent-hurt → all-out (causes wrong NRR for 2023/24)
UPDATE season_points_config
SET absent_hurt_as_allout = false
WHERE league_id = (SELECT id FROM leagues WHERE slug = 'ilt20');

-- ═══════════════════════════════════════════════════════════════════════════
-- Part 2: Update ensure_season_points_config to copy the new column
-- ═══════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION ensure_season_points_config(p_season_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_league_id uuid;
  v_exists boolean;
  v_source_id uuid;
BEGIN
  SELECT league_id INTO v_league_id FROM seasons WHERE id = p_season_id;
  IF v_league_id IS NULL THEN RETURN; END IF;

  SELECT EXISTS(SELECT 1 FROM season_points_config WHERE season_id = p_season_id) INTO v_exists;
  IF v_exists THEN RETURN; END IF;

  -- Try league-level default first
  SELECT id INTO v_source_id
  FROM season_points_config
  WHERE league_id = v_league_id AND season_id IS NULL
  LIMIT 1;

  -- Fall back to most recent season config for the same league
  IF v_source_id IS NULL THEN
    SELECT spc.id INTO v_source_id
    FROM season_points_config spc
    JOIN seasons s ON s.id = spc.season_id
    WHERE spc.league_id = v_league_id AND spc.season_id IS NOT NULL AND spc.season_id <> p_season_id
    ORDER BY s.slug DESC
    LIMIT 1;
  END IF;

  IF v_source_id IS NULL THEN RETURN; END IF;

  INSERT INTO season_points_config (
    league_id, season_id, win_points, loss_points, tie_points, no_result_points,
    bonus_enabled, bonus_points, bonus_condition, tiebreakers, playoff_qualification_spots,
    absent_hurt_as_allout
  )
  SELECT
    v_league_id, p_season_id,
    d.win_points, d.loss_points, d.tie_points, d.no_result_points,
    d.bonus_enabled, d.bonus_points, d.bonus_condition,
    d.tiebreakers, d.playoff_qualification_spots,
    d.absent_hurt_as_allout
  FROM season_points_config d
  WHERE d.id = v_source_id;
END;
$$;

-- ═══════════════════════════════════════════════════════════════════════════
-- Part 3: Update refresh_team_points to respect absent_hurt_as_allout
-- ═══════════════════════════════════════════════════════════════════════════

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
  v_absent_hurt boolean := false;
  v_played int; v_won int; v_lost int; v_tied int; v_nr int;
  v_points int; v_bonus_total int := 0;
  v_runs_scored int; v_eff_balls_faced numeric;
  v_runs_conceded int; v_eff_balls_bowled numeric;
  v_nrr numeric;
  v_tiebreakers jsonb;
BEGIN
  SELECT league_id INTO v_league_id FROM seasons WHERE id = p_season_id;

  SELECT c.win_points, c.loss_points, c.tie_points, c.no_result_points,
         c.bonus_enabled, c.bonus_points, c.tiebreakers, c.absent_hurt_as_allout
  INTO v_win_pts, v_loss_pts, v_tie_pts, v_nr_pts,
       v_bonus_enabled, v_bonus_pts, v_tiebreakers, v_absent_hurt
  FROM season_points_config c
  WHERE (c.season_id = p_season_id)
     OR (c.league_id = v_league_id AND c.season_id IS NULL)
  ORDER BY c.season_id IS NULL
  LIMIT 1;

  IF v_win_pts IS NULL THEN
    v_win_pts := 2; v_loss_pts := 0; v_tie_pts := 1; v_nr_pts := 1;
    v_bonus_enabled := false; v_bonus_pts := 0; v_absent_hurt := false;
    v_tiebreakers := '["points","wins","net_run_rate"]'::jsonb;
  END IF;

  -- Win/loss/tie/NR counts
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
        -- Absent-hurt: only when league config enables it
        WHEN v_absent_hurt
             AND i.total_balls < (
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
        WHEN v_absent_hurt
             AND i.total_balls < (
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

  -- Bonus points with absent-hurt detection (DLS excluded)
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
                       OR (v_absent_hurt
                           AND inn.total_balls < coalesce(m.overs, 20) * 6
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * 6 / sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (v_absent_hurt
                           AND inn.total_balls < coalesce(m.overs, 20) * 6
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
                       OR (v_absent_hurt
                           AND inn.total_balls < coalesce(m.overs, 20) * 6
                           AND m.winner_id IS NOT NULL
                           AND inn.batting_team_id <> m.winner_id
                           AND m.method IS NULL)
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * 6 / sum(
                CASE WHEN inn.total_wickets >= 10
                       OR (v_absent_hurt
                           AND inn.total_balls < coalesce(m.overs, 20) * 6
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

-- ═══════════════════════════════════════════════════════════════════════════
-- Part 4: Insert missing ILT20 2022/23 matches 16 and 18 (abandoned, no ball bowled)
-- ═══════════════════════════════════════════════════════════════════════════

-- Match 16: Gulf Giants vs Abu Dhabi Knight Riders, Jan 25 2023, abandoned (rain)
INSERT INTO matches (
  league_id, season_id, venue_id, team_a_id, team_b_id,
  match_number, stage, match_date, format, result_type, status, overs, slug
)
SELECT
  l.id,
  '748d8c08-8d88-42ea-b604-b271d81a6952',
  'd0b5e313-fcfb-470f-8b10-2e71130fe798',
  '8afd8f05-6732-4263-8d77-9626b77a1ebc',
  'b4152699-4a78-4c1f-b937-047b98616653',
  '16', 'league', '2023-01-25', 'T20', 'no_result', 'completed', 20,
  'ilt20-2022-23-match-16-gg-vs-adkr'
FROM leagues l WHERE l.slug = 'ilt20'
ON CONFLICT (slug) DO NOTHING;

-- Match 18: Gulf Giants vs MI Emirates, Jan 27 2023, abandoned (rain)
INSERT INTO matches (
  league_id, season_id, venue_id, team_a_id, team_b_id,
  match_number, stage, match_date, format, result_type, status, overs, slug
)
SELECT
  l.id,
  '748d8c08-8d88-42ea-b604-b271d81a6952',
  'd0b5e313-fcfb-470f-8b10-2e71130fe798',
  '8afd8f05-6732-4263-8d77-9626b77a1ebc',
  '194ee7f3-b1dc-4941-bde0-5bed82d9d988',
  '18', 'league', '2023-01-27', 'T20', 'no_result', 'completed', 20,
  'ilt20-2022-23-match-18-gg-vs-me'
FROM leagues l WHERE l.slug = 'ilt20'
ON CONFLICT (slug) DO NOTHING;

-- ═══════════════════════════════════════════════════════════════════════════
-- Part 5: Refresh points for all affected teams
-- ═══════════════════════════════════════════════════════════════════════════

-- Refresh all ILT20 seasons (absent-hurt fix affects 2023/24; missing matches affect 2022/23)
DO $$
DECLARE
  v_season record;
  v_team record;
BEGIN
  FOR v_season IN
    SELECT s.id as season_id
    FROM seasons s JOIN leagues l ON l.id = s.league_id
    WHERE l.slug = 'ilt20'
  LOOP
    FOR v_team IN
      SELECT DISTINCT
        CASE WHEN m.team_a_id = t.id THEN t.id ELSE t.id END as team_id
      FROM matches m
      JOIN teams t ON t.id IN (m.team_a_id, m.team_b_id)
      WHERE m.season_id = v_season.season_id AND m.status = 'completed'
    LOOP
      PERFORM refresh_team_points(v_season.season_id, v_team.team_id);
    END LOOP;
  END LOOP;

  -- Also refresh SA20 to ensure absent_hurt_as_allout=true still works correctly
  FOR v_season IN
    SELECT s.id as season_id
    FROM seasons s JOIN leagues l ON l.id = s.league_id
    WHERE l.slug = 'sa20'
  LOOP
    FOR v_team IN
      SELECT DISTINCT
        CASE WHEN m.team_a_id = t.id THEN t.id ELSE t.id END as team_id
      FROM matches m
      JOIN teams t ON t.id IN (m.team_a_id, m.team_b_id)
      WHERE m.season_id = v_season.season_id AND m.status = 'completed'
    LOOP
      PERFORM refresh_team_points(v_season.season_id, v_team.team_id);
    END LOOP;
  END LOOP;
END;
$$;
