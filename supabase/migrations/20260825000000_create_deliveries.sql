-- =============================================================================
-- CricCity: deliveries table
-- Ball-by-ball data from Cricsheet JSON. Backend-only storage for MVP.
-- =============================================================================

create table if not exists deliveries (

  -- Identity
  id                      uuid primary key default gen_random_uuid(),

  -- Parent relationships
  match_id                uuid not null
                          references matches(id) on delete cascade,

  innings_id              uuid not null
                          references innings(id) on delete cascade,

  -- Denormalized from innings for efficient ordering without join
  innings_number          smallint not null,

  -- Delivery identification
  -- over_number: 0-indexed (Cricsheet convention). Display over 1 = over_number 0.
  -- delivery_number: 0-indexed sequence within the over, includes wides/no-balls.
  -- actual_delivery: computed display label e.g. "0.1", "6.5". Not unique per innings
  --   because wides/no-balls can repeat the same actual_delivery value.
  over_number             integer not null,
  delivery_number         integer not null,
  actual_delivery         text not null,

  -- Players involved (FK to players)
  batter_id               uuid not null references players(id),
  non_striker_id          uuid not null references players(id),
  bowler_id               uuid not null references players(id),

  -- Scalar run columns (extracted from Cricsheet "runs" object)
  batter_runs             integer not null,
  extras_runs             integer not null,
  total_runs              integer not null,
  non_boundary            boolean,

  -- JSONB: complete Cricsheet nested objects (NULL = absent from source)
  runs                    jsonb not null,
  extras                  jsonb,
  wickets                 jsonb,
  replacements            jsonb,
  review                  jsonb,

  -- Complete raw delivery JSON (source preservation)
  raw_delivery            jsonb not null,

  -- Source tracking
  cricsheet_data_version  text,
  source_revision         integer,

  -- Timestamps
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- Indexes

-- Primary lookup: all deliveries in an innings, ordered
create index if not exists idx_deliveries_innings_order
  on deliveries (innings_id, over_number, delivery_number);

-- Match-level lookup
create index if not exists idx_deliveries_match
  on deliveries (match_id);

-- Player-level lookups
create index if not exists idx_deliveries_batter
  on deliveries (batter_id);

create index if not exists idx_deliveries_bowler
  on deliveries (bowler_id);

-- Uniqueness: one delivery per (innings, over, delivery_number)
create unique index if not exists idx_deliveries_unique
  on deliveries (innings_id, over_number, delivery_number);

-- RLS
alter table deliveries enable row level security;

create policy "public read" on deliveries
  for select using (true);
