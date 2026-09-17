-- Use single-year (start year) slugs and labels for all cross-year seasons.
--
-- Cross-year seasons like "2022/23" use slug "2022" (start year only).
-- This avoids collision with LPL's single-year "2023" season since
-- "2022/23" → "2022" and "2023" → "2023" are distinct.

-- SA20 seasons
UPDATE seasons SET slug = '2022' WHERE slug = '2022-23' AND league_id = (SELECT id FROM leagues WHERE slug = 'sa20');
UPDATE seasons SET slug = '2023' WHERE slug = '2023-24' AND league_id = (SELECT id FROM leagues WHERE slug = 'sa20');
UPDATE seasons SET slug = '2024' WHERE slug = '2024-25' AND league_id = (SELECT id FROM leagues WHERE slug = 'sa20');
UPDATE seasons SET slug = '2025' WHERE slug = '2025-26' AND league_id = (SELECT id FROM leagues WHERE slug = 'sa20');

-- ILT20 seasons
UPDATE seasons SET slug = '2022' WHERE slug = '2022-23' AND league_id = (SELECT id FROM leagues WHERE slug = 'ilt20');
UPDATE seasons SET slug = '2023' WHERE slug = '2023-24' AND league_id = (SELECT id FROM leagues WHERE slug = 'ilt20');
UPDATE seasons SET slug = '2024' WHERE slug = '2024-25' AND league_id = (SELECT id FROM leagues WHERE slug = 'ilt20');
UPDATE seasons SET slug = '2025' WHERE slug = '2025-26' AND league_id = (SELECT id FROM leagues WHERE slug = 'ilt20');

-- LPL cross-year seasons
UPDATE seasons SET slug = '2020' WHERE slug = '2020-21' AND league_id = (SELECT id FROM leagues WHERE slug = 'lpl');
UPDATE seasons SET slug = '2021' WHERE slug = '2021-22' AND league_id = (SELECT id FROM leagues WHERE slug = 'lpl');
UPDATE seasons SET slug = '2022' WHERE slug = '2022-23' AND league_id = (SELECT id FROM leagues WHERE slug = 'lpl');

-- NPL seasons
UPDATE seasons SET slug = '2024' WHERE slug = '2024-25' AND league_id = (SELECT id FROM leagues WHERE slug = 'npl');
UPDATE seasons SET slug = '2025' WHERE slug = '2025-26' AND league_id = (SELECT id FROM leagues WHERE slug = 'npl');

-- Labels: "SA20 2022/23" → "SA20 2022" etc.
UPDATE seasons SET label = regexp_replace(label, '(\d{4})/\d{2,4}$', '\1')
WHERE label ~ '\d{4}/\d{2,4}$';

-- Match slugs: strip the 2-digit end-year portion
UPDATE matches SET slug = regexp_replace(slug, '-(\d{4})-(\d{2})-match-', '-\1-match-')
WHERE slug ~ '-\d{4}-\d{2}-match-';
