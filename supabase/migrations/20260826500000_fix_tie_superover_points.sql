-- Fix refresh_team_points to handle tie matches resolved by super over.
--
-- A tie with a super over has: result_type = 'tie', winner_id = eliminator team.
-- The super over winner should get win points (4), the loser should get loss points (0).
-- Only true unresolved ties (winner_id IS NULL) should get tie points (2 each).
--
-- Also: loss count previously only checked result_type = 'normal', missing
-- tie matches where the other team won via super over.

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

  -- NRR batting: exclude no-result matches and super overs
  SELECT coalesce(sum(i.total_runs), 0),
         coalesce(sum(
           CASE WHEN i.total_wickets = 10
             THEN coalesce(m.overs, 20) * 6
             ELSE i.total_balls
           END
         ), 0)
  INTO v_runs_scored, v_eff_balls_faced
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed'
    AND i.batting_team_id = p_team_id AND NOT i.is_super_over
    AND m.stage = 'league'
    AND m.result_type <> 'no_result';

  -- NRR bowling: exclude no-result matches and super overs
  SELECT coalesce(sum(i.total_runs), 0),
         coalesce(sum(
           CASE WHEN i.total_wickets = 10
             THEN coalesce(m.overs, 20) * 6
             ELSE i.total_balls
           END
         ), 0)
  INTO v_runs_conceded, v_eff_balls_bowled
  FROM innings i JOIN matches m ON m.id = i.match_id
  WHERE m.season_id = p_season_id AND m.status = 'completed'
    AND i.bowling_team_id = p_team_id AND NOT i.is_super_over
    AND m.stage = 'league'
    AND m.result_type <> 'no_result';

  v_nrr := (CASE WHEN v_eff_balls_faced > 0
              THEN v_runs_scored::numeric * 6 / v_eff_balls_faced ELSE 0 END)
         - (CASE WHEN v_eff_balls_bowled > 0
              THEN v_runs_conceded::numeric * 6 / v_eff_balls_bowled ELSE 0 END);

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
                CASE WHEN inn.total_wickets = 10
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * 6 / sum(
                CASE WHEN inn.total_wickets = 10
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END)
              ELSE 0 END
             FROM innings inn
             WHERE inn.match_id = m.id
               AND inn.batting_team_id = m.winner_id
               AND NOT inn.is_super_over
            ) AS winner_rr,
            (SELECT CASE WHEN sum(
                CASE WHEN inn.total_wickets = 10
                  THEN coalesce(m.overs, 20) * 6
                  ELSE inn.total_balls END) > 0
              THEN sum(inn.total_runs)::numeric * 6 / sum(
                CASE WHEN inn.total_wickets = 10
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

-- Also fix ensure_season_points_config to copy from the most recent season config
-- for the same league, rather than falling back to generic defaults when no
-- league-level default (season_id IS NULL) exists.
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
    SELECT * FROM season_points_config
    WHERE league_id = v_league_id AND season_id IS NULL
    UNION ALL
    SELECT spc.* FROM season_points_config spc
    JOIN seasons s ON s.id = spc.season_id
    WHERE spc.league_id = v_league_id AND spc.season_id IS NOT NULL AND spc.season_id <> p_season_id
    ORDER BY s.slug DESC
    LIMIT 1
  ) d
  LIMIT 1;
END;
$$;
