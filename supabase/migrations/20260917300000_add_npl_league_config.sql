-- Add NPL (Nepal Premier League) league and its points configuration.
--
-- NPL uses standard T20 league scoring:
--   Win = 2, Loss = 0, Tie = 1, NR = 1, No bonus points.
--   Tiebreakers: Points → Net Run Rate → Head-to-Head
--   Top 4 qualify for playoffs.
--
-- A league-level default config (season_id = NULL) is created so that
-- ensure_season_points_config automatically provisions each new NPL
-- season with the correct settings during ingestion.

-- 1. Create the NPL league
INSERT INTO leagues (slug, name, short_name, competition_type, format, country, description, founded, sort_order)
VALUES (
  'npl',
  'Nepal Premier League',
  'NPL',
  'league',
  'T20',
  'Nepal',
  'The Nepal Premier League (NPL) is a professional franchise T20 cricket league in Nepal.',
  '2024',
  5
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Create league-level default points config for NPL.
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
  '["points","net_run_rate","head_to_head"]'::jsonb, 4
FROM leagues l
WHERE l.slug = 'npl'
ON CONFLICT (league_id) WHERE season_id IS NULL DO NOTHING;
