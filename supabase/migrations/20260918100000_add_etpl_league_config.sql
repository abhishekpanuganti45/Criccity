-- Add ETPL (European T20 Premier League) league and its points configuration.
--
-- ETPL points system (verified from Wikipedia/official sources):
--   Win = 2, Loss = 0, Tie = 1, NR = 1
--   No bonus points
--   Tiebreakers: Points → NRR → most wickets per fair balls → lots
--   Top 3 qualify: 1st → Final, 2nd vs 3rd → Qualifier
--
-- Inaugural season: 2026. Hosts: Netherlands + Ireland.

-- 1. Create the ETPL league
INSERT INTO leagues (slug, name, short_name, competition_type, format, country, description, founded, status, sort_order)
VALUES (
  'european-t20-premier-league',
  'European T20 Premier League',
  'ETPL',
  'league',
  'T20',
  'Europe',
  'The European T20 Premier League (ETPL) is a professional franchise T20 cricket league founded in partnership with the cricket boards of Scotland, Ireland, and the Netherlands. The inaugural season was held in 2026.',
  '2026',
  'active',
  7
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Create league-level default points config for ETPL.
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
  '["points","net_run_rate"]'::jsonb, 3
FROM leagues l
WHERE l.slug = 'european-t20-premier-league'
ON CONFLICT (league_id) WHERE season_id IS NULL DO NOTHING;
