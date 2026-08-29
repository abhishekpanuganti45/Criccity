-- =============================================================================
-- CricCity: deliveries table
-- Source-of-truth for all ball-by-ball data from Cricsheet JSON v1.2.0
-- =============================================================================
--
-- Design principles:
--   1. Preserve EVERY field from Cricsheet delivery objects without loss.
--   2. Expose frequently-queried scalars as proper columns for fast SQL.
--   3. Keep full JSONB copies of nested objects (runs, extras, wickets,
--      replacements, review) so no source data is lost.
--   4. Store the complete original delivery JSON in raw_delivery as the
--      ultimate source-preservation layer.
--   5. NO derived columns (is_boundary, strike_rate, economy, etc.).
--
-- Cricsheet JSON path:
--   file → innings[] → overs[] → deliveries[]
--
-- Each row in this table = one delivery from that nested structure.
-- =============================================================================

create table deliveries (

  -- ── Identity ──────────────────────────────────────────────────────────────

  id                      uuid primary key default gen_random_uuid(),

  -- ── Parent relationships ──────────────────────────────────────────────────

  match_id                uuid not null
                          references matches(id) on delete cascade,

  innings_id              uuid not null
                          references innings(id) on delete cascade,

  -- ── Denormalized innings number ─────────────────────────────────────────
  --
  -- Stored alongside the FK for efficient ordering/filtering without join.
  -- Values 1–4 (matches innings.innings_number after super-over relaxation).

  innings_number          smallint not null,

  -- ── Delivery identification ───────────────────────────────────────────────
  --
  -- over_number:      0-indexed over (Cricsheet uses 0-based overs).
  --                   Over 1 in display = over_number 0 in Cricsheet.
  --
  -- delivery_number:  Sequence within the over (0-indexed in Cricsheet).
  --                   Increments for every delivery INCLUDING wides/no-balls.
  --                   Over with 8 deliveries (2 wides + 6 legal) has
  --                   delivery_number 0..7.
  --
  -- actual_delivery:  Cricsheet "actual_delivery" field, stored as TEXT.
  --                   Format examples: "0.1", "0.2", "6.5", "23.10".
  --                   NOT unique per innings because wides/no-balls can
  --                   produce repeated actual_delivery values.
  --                   This is the display-friendly delivery identifier.

  over_number             integer not null,
  delivery_number         integer not null,
  actual_delivery         text not null,

  -- ── Players involved ──────────────────────────────────────────────────────
  --
  -- FK to players(id). The importer must resolve Cricsheet player names
  -- (and registry IDs where available) to CricCity player UUIDs.

  batter_id               uuid not null references players(id),
  non_striker_id           uuid not null references players(id),
  bowler_id               uuid not null references players(id),

  -- ── Scalar run columns (for efficient querying) ───────────────────────────
  --
  -- Extracted from the Cricsheet "runs" object:
  --   batter_runs   ← runs.batter
  --   extras_runs   ← runs.extras
  --   total_runs    ← runs.total
  --   non_boundary  ← runs.non_boundary (null when absent)

  batter_runs             integer not null,
  extras_runs             integer not null,
  total_runs              integer not null,
  non_boundary            boolean,

  -- ── JSONB: complete Cricsheet nested objects ──────────────────────────────
  --
  -- These columns preserve the FULL original Cricsheet structures.
  -- NULL means the field was absent from the Cricsheet delivery.

  -- runs: always present in Cricsheet (required field)
  -- Example: {"batter": 4, "extras": 0, "total": 4}
  -- May also contain: "non_boundary": true
  runs                    jsonb not null,

  -- extras: present only when extras occurred on this delivery
  -- Example: {"wides": 1} or {"noballs": 1, "byes": 4}
  -- Known keys: wides, noballs, byes, legbyes, penalty
  extras                  jsonb,

  -- wickets: array of wicket objects. A single delivery can have
  -- multiple dismissals (e.g., run out of non-striker on the same ball).
  -- Example: [{"kind": "caught", "player_out": "V Kohli",
  --            "fielders": [{"name": "JE Root"}]}]
  -- Each element: kind (required), player_out (required),
  --               fielders (optional array of objects with "name")
  wickets                 jsonb,

  -- replacements: player substitutions that occurred at this delivery.
  -- Contains "match" and/or "role" arrays.
  -- match[]: {in, out, reason, team}
  --   reason: concussion_substitute, covid_replacement, injury_substitute,
  --           national_callup, national_release, supersub,
  --           tactical_substitute, unknown
  -- role[]: {in, out (optional), reason, role}
  --   role: "bowler" or "batter"
  --   reason: excluded variants, injury, too many overs, unknown
  replacements            jsonb,

  -- review: DRS/review data for this delivery.
  -- Example: {"by": "India", "batter": "V Kohli",
  --           "decision": "struck down", "umpire": "HD Bird",
  --           "umpires_call": true}
  -- Fields: by (required), batter (required), decision (required),
  --         umpire (optional), umpires_call (optional boolean)
  review                  jsonb,

  -- ── Complete raw delivery JSON ────────────────────────────────────────────
  --
  -- The ENTIRE original Cricsheet delivery object, unmodified.
  -- This is the ultimate source-preservation field.
  -- If Cricsheet adds new fields in the future, they are captured here
  -- automatically without schema changes.

  raw_delivery            jsonb not null,

  -- ── Source tracking ───────────────────────────────────────────────────────

  -- Cricsheet JSON format version that produced this record
  cricsheet_data_version  text,

  -- Cricsheet file revision number (if the importer tracks it)
  source_revision         integer,

  -- ── Timestamps ────────────────────────────────────────────────────────────

  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- =============================================================================
-- INDEXES
-- =============================================================================
--
-- Targeted indexes for the primary query paths.
-- This table will grow to tens of millions of rows, so only index
-- what is actually queried.

-- Primary lookup: all deliveries in an innings, ordered
create index idx_deliveries_innings_order
  on deliveries (innings_id, over_number, delivery_number);

-- Match-level lookup: all deliveries in a match
create index idx_deliveries_match
  on deliveries (match_id);

-- Player-level lookups: batting and bowling stats across matches
create index idx_deliveries_batter
  on deliveries (batter_id);

create index idx_deliveries_bowler
  on deliveries (bowler_id);

-- =============================================================================
-- UNIQUENESS
-- =============================================================================
--
-- A delivery is uniquely identified within an innings by the combination
-- of over_number and delivery_number.
--
-- over_number: 0-indexed over from Cricsheet
-- delivery_number: 0-indexed sequence within that over (includes
--   wides/no-balls as separate entries)
--
-- actual_delivery is NOT part of this constraint because wides/no-balls
-- can produce repeated actual_delivery values within the same over.

create unique index idx_deliveries_unique
  on deliveries (innings_id, over_number, delivery_number);

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

alter table deliveries enable row level security;

create policy "public read" on deliveries
  for select using (true);
