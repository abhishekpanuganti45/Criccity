-- RPC function: returns venue_id + match_count via DB-side GROUP BY
create or replace function get_venue_match_counts()
returns table(venue_id uuid, match_count bigint)
language sql
stable
security invoker
as $$
  select m.venue_id, count(*) as match_count
  from matches m
  where m.venue_id is not null
  group by m.venue_id;
$$;
