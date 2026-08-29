-- Fix ensure_season_points_config: the UNION ALL subquery referenced table alias
-- "s" in ORDER BY, but "s" only exists in the second branch. Restructure to use
-- two separate lookups: league default first, then most recent season fallback.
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
    bonus_enabled, bonus_points, bonus_condition, tiebreakers, playoff_qualification_spots
  )
  SELECT
    v_league_id, p_season_id,
    d.win_points, d.loss_points, d.tie_points, d.no_result_points,
    d.bonus_enabled, d.bonus_points, d.bonus_condition,
    d.tiebreakers, d.playoff_qualification_spots
  FROM season_points_config d
  WHERE d.id = v_source_id;
END;
$$;
