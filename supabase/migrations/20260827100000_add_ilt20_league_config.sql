-- Add ILT20 (International League T20) league and its points configuration.
--
-- ILT20 uses a standard points system:
--   Win = 2, Loss = 0, Tie = 1, NR = 1, No bonus points.
-- This is independent of SA20's system (Win=4, Bonus=+1, etc.).
--
-- A league-level default config (season_id = NULL) is created so that
-- ensure_season_points_config automatically provisions each new ILT20
-- season with the correct settings during ingestion.

-- 1. Create the ILT20 league
INSERT INTO leagues (slug, name, short_name, competition_type, format, country, description, founded, sort_order)
VALUES (
  'ilt20',
  'International League T20',
  'ILT20',
  'league',
  'T20',
  'UAE',
  'The International League T20 (ILT20) is a professional franchise T20 cricket league in the UAE.',
  '2023',
  2
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Create league-level default points config for ILT20.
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
WHERE l.slug = 'ilt20'
ON CONFLICT (league_id) WHERE season_id IS NULL DO NOTHING;
