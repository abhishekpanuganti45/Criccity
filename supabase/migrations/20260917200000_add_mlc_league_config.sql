-- Add MLC (Major League Cricket) league and its points configuration.
--
-- MLC uses standard T20 league scoring:
--   Win = 2, Loss = 0, Tie = 1, NR = 1, No bonus points.
--   Tiebreakers: Points → Wins → Net Run Rate
--   Top 4 qualify for playoffs.
--
-- A league-level default config (season_id = NULL) is created so that
-- ensure_season_points_config automatically provisions each new MLC
-- season with the correct settings during ingestion.

-- 1. Create the MLC league
INSERT INTO leagues (slug, name, short_name, competition_type, format, country, description, founded, sort_order)
VALUES (
  'mlc',
  'Major League Cricket',
  'MLC',
  'league',
  'T20',
  'United States',
  'Major League Cricket (MLC) is a professional franchise T20 cricket league in the United States.',
  '2023',
  4
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Create league-level default points config for MLC.
-- Uses the partial unique index idx_points_config_league_default (league_id WHERE season_id IS NULL).
INSERT INTO season_points_config (
  league_id, season_id,
  win_points, loss_points, tie_points, no_result_points,
  bonus_enabled, bonus_points, bonus_condition,
  tiebreakers, playoff_qualification_spots
)
SELECT
  l.id, NULL,
  2, 0, 1, 1,
  false, 0, NULL,
  '["points","wins","net_run_rate"]'::jsonb, 4
FROM leagues l
WHERE l.slug = 'mlc'
ON CONFLICT (league_id) WHERE season_id IS NULL DO NOTHING;
