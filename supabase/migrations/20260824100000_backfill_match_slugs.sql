-- =============================================================================
-- Backfill matches.slug for all existing matches
-- Format: {team_a_slug}-vs-{team_b_slug}-{match_number}-match-{day}-{mon}
-- =============================================================================

-- Step 1: backfill slugs using team slugs, match number, and match date
update matches m
set slug = (
  select
    ta.slug || '-vs-' || tb.slug
    || case
         when m.match_number is not null
         then '-' || lower(regexp_replace(regexp_replace(m.match_number, '^Match\s*', '', 'i'), '[^a-z0-9]', '', 'gi'))
              || '-match'
         else '-match'
       end
    || '-' || extract(day from m.match_date)::integer::text
    || '-' || to_char(m.match_date, 'mon')
  from teams ta, teams tb
  where ta.id = m.team_a_id
    and tb.id = m.team_b_id
)
where m.slug is null;

-- Step 2: handle collisions by appending -2, -3, etc.
-- Find duplicates and resolve them deterministically (ordered by match_date, then id)
do $$
declare
  dup_slug text;
  match_rec record;
  counter integer;
begin
  for dup_slug in
    select slug from matches where slug is not null group by slug having count(*) > 1
  loop
    counter := 2;
    for match_rec in
      select id from matches where slug = dup_slug order by match_date, id offset 1
    loop
      update matches set slug = dup_slug || '-' || counter where id = match_rec.id;
      counter := counter + 1;
    end loop;
  end loop;
end $$;
