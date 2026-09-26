-- Add WPL (Women's Premier League) league and its points configuration.
--
-- WPL uses standard T20 league scoring:
--   Win = 2, Loss = 0, Tie = 1, NR = 1, No bonus points.
--   Tiebreakers: Points → Net Run Rate → Head-to-Head
--   Top 3 qualify for playoffs (1st → Final, 2nd vs 3rd → Eliminator).
--
-- A league-level default config (season_id = NULL) is created so that
-- ensure_season_points_config automatically provisions each new WPL
-- season with the correct settings during ingestion.

-- 1. Create the WPL league
INSERT INTO leagues (slug, name, short_name, competition_type, format, country, description, founded, sort_order)
VALUES (
  'wpl',
  'Women''s Premier League',
  'WPL',
  'league',
  'T20',
  'India',
  'The Women''s Premier League (WPL) is a professional franchise T20 cricket league for women in India, organized by the BCCI.',
  '2023',
  8
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Create league-level default points config for WPL.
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
  '["points","net_run_rate","head_to_head"]'::jsonb, 3
FROM leagues l
WHERE l.slug = 'wpl'
ON CONFLICT (league_id) WHERE season_id IS NULL DO NOTHING;
