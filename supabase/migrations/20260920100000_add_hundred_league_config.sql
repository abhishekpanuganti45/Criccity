-- Add The Hundred Men's Competition league and points configuration.
--
-- The Hundred points system (verified from official ECB/The Hundred sources
-- and ESPNcricinfo standings across all seasons 2021-2026):
--   Win = 4, Loss = 0, Tie = 2, NR = 2
--   No bonus points
--   Tiebreakers: Points → NRR
--   Top 3 qualify: 1st → Final, 2nd vs 3rd → Eliminator
--
-- Format: 100-ball (100b), 5-ball overs, 20 overs per innings
-- Seasons: 2021-2026 (ongoing)

-- 1. Create The Hundred league
INSERT INTO leagues (slug, name, short_name, competition_type, format, country, description, founded, status, sort_order)
VALUES (
  'the-hundred',
  'The Hundred Men''s Competition',
  'HND',
  'league',
  '100b',
  'England',
  'The Hundred is a 100-ball cricket competition featuring eight city-based franchises, launched by the ECB in 2021. Each innings consists of 100 balls bowled in sets of five.',
  '2021',
  'active',
  8
)
ON CONFLICT (slug) DO NOTHING;

-- 2. Create league-level default points config
INSERT INTO season_points_config (
  league_id, season_id,
  win_points, loss_points, tie_points, no_result_points,
  bonus_enabled, bonus_points, bonus_condition,
  tiebreakers, playoff_qualification_spots
)
SELECT
  l.id, NULL,
  4, 0, 2, 2,
  false, 0, NULL,
  '["points","net_run_rate"]'::jsonb, 3
FROM leagues l
WHERE l.slug = 'the-hundred'
ON CONFLICT (league_id) WHERE season_id IS NULL DO NOTHING;
