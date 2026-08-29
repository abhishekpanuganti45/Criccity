-- Fix: Points table should only count league-stage matches (stage IS NULL).
-- Playoff matches (Semi Final, Final, Qualifier, Eliminator) must be excluded.

CREATE OR REPLACE FUNCTION refresh_team_points(p_season_id uuid, p_team_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  v_played int; v_won int; v_lost int; v_tied int; v_nr int; v_points int;
  v_runs_scored int; v_balls_faced int; v_runs_conceded int; v_balls_bowled int; v_nrr numeric;
BEGIN
  SELECT
    count(*), count(*) filter (where m.winner_id = p_team_id),
    count(*) filter (where m.result_type = 'normal' and m.winner_id is not null and m.winner_id <> p_team_id),
    count(*) filter (where m.result_type = 'tie'), count(*) filter (where m.result_type = 'no_result')
  INTO v_played, v_won, v_lost, v_tied, v_nr
  FROM matches m
  WHERE m.season_id = p_season_id AND m.status = 'completed'
    AND (m.team_a_id = p_team_id OR m.team_b_id = p_team_id)
    AND m.stage IS NULL;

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

  v_nrr := (case when v_balls_faced > 0 then v_runs_scored::numeric * 6 / v_balls_faced else 0 end)
         - (case when v_balls_bowled > 0 then v_runs_conceded::numeric * 6 / v_balls_bowled else 0 end);
  v_points := v_won * 2 + v_tied * 1 + v_nr * 1;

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

  UPDATE season_points_table spt SET position = ranked.rn
  FROM (
    SELECT team_id, row_number() over (order by points desc, net_run_rate desc) as rn
    FROM season_points_table WHERE season_id = p_season_id
  ) ranked
  WHERE spt.season_id = p_season_id AND spt.team_id = ranked.team_id;
END;
$$;
