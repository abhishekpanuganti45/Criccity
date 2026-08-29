# CricCity Raw Database Schema Guide

## 1. Final Table List

| # | Table | Purpose | Row Scale | Source |
|---|---|---|---|---|
| 1 | `leagues` | Competitions / tournaments | ~100-200 | Cricsheet + CricCity manual |
| 2 | `seasons` | Seasons within leagues | ~2,000-5,000 | Cricsheet + CricCity manual |
| 3 | `teams` | All teams | ~500-1,000 | Cricsheet + CricCity manual |
| 4 | `players` | All players | ~10,000-50,000 | Cricsheet + CricCity manual |
| 5 | `venues` | All venues | ~500-1,000 | Cricsheet + CricCity manual |
| 6 | `matches` | All matches | 100,000+ | Cricsheet |
| 7 | `match_players` | Playing XI per match | ~2,000,000+ | Cricsheet info.players |
| 8 | `match_officials` | Umpires/referee per match | ~400,000+ | Cricsheet info.officials |
| 9 | `innings` | Innings per match | ~300,000+ | Cricsheet innings |
| 10 | `deliveries` | Ball-by-ball data | 30,000,000+ | Cricsheet innings.overs.deliveries |
| 11 | `season_teams` | Team participation in seasons | ~5,000-20,000 | Derived from matches / manual |
| 12 | `season_squads` | Full squad for team-season | ~50,000-200,000 | CricCity manual |
| 13 | `season_standings` | Official points table | ~5,000-20,000 | CricCity manual / official source |
| 14 | `news_articles` | CMS editorial content | Variable | CricCity manual |

**Total: 14 tables** (10 source data + 2 relationship + 1 official standings + 1 CMS)

---

## 2. Column Reference

### leagues

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| name | text | NO | | Cricsheet |
| short_name | text | YES | | CricCity manual |
| slug | text | NO (unique) | | CricCity manual |
| format | text | YES | | Cricsheet |
| gender | text | YES | | Cricsheet |
| competition_type | text | YES | | CricCity manual |
| country | text | YES | | CricCity manual |
| region | text | YES | | CricCity manual |
| administrator | text | YES | | CricCity manual |
| cricsheet_id | text | YES (unique) | | Cricsheet |
| logo_url | text | YES | | CricCity manual |
| background_image_url | text | YES | | CricCity manual |
| description | text | YES | | CricCity manual |
| is_active | boolean | YES | | CricCity manual |

### seasons

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| league_id | uuid | NO | FK -> leagues | Cricsheet |
| label | text | NO | | Cricsheet |
| cricsheet_season | text | YES | | Cricsheet |
| start_date | date | YES | | CricCity manual |
| end_date | date | YES | | CricCity manual |
| status | text | YES | | CricCity manual |

### teams

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| name | text | NO | | Cricsheet |
| short_name | text | YES | | CricCity manual |
| slug | text | NO (unique) | | CricCity manual |
| cricsheet_name | text | YES | | Cricsheet |
| team_type | text | YES | | CricCity manual |
| country | text | YES | | CricCity manual |
| logo_url | text | YES | | CricCity manual |
| home_venue_id | uuid | YES | FK -> venues | CricCity manual |
| founded_year | int | YES | | CricCity manual |
| is_active | boolean | YES | | CricCity manual |

### players

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| cricsheet_id | text | YES (unique) | | Cricsheet registry |
| full_name | text | NO | | Cricsheet |
| cricsheet_name | text | YES | | Cricsheet |
| slug | text | NO (unique) | | CricCity manual |
| known_as | text | YES | | CricCity manual |
| date_of_birth | date | YES | | CricCity manual |
| nationality | text | YES | | CricCity manual |
| batting_style | text | YES | | CricCity manual |
| bowling_style | text | YES | | CricCity manual |
| role | text | YES | | CricCity manual |
| photo_url | text | YES | | CricCity manual |
| is_active | boolean | YES | | CricCity manual |

### venues

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| name | text | NO | | Cricsheet |
| city | text | YES | | Cricsheet |
| country | text | YES | | CricCity manual |
| slug | text | NO (unique) | | CricCity manual |
| cricsheet_name | text | YES | | Cricsheet |
| capacity | text | YES | | CricCity manual |
| image_url | text | YES | | CricCity manual |
| latitude | numeric | YES | | CricCity manual |
| longitude | numeric | YES | | CricCity manual |

### matches

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| cricsheet_id | text | YES (unique) | | Cricsheet |
| league_id | uuid | YES | FK -> leagues | Cricsheet |
| season_id | uuid | YES | FK -> seasons | Cricsheet |
| venue_id | uuid | YES | FK -> venues | Cricsheet |
| team_a_id | uuid | NO | FK -> teams | Cricsheet |
| team_b_id | uuid | NO | FK -> teams | Cricsheet |
| match_date | date | NO | | Cricsheet |
| match_dates | date[] | YES | | Cricsheet |
| match_time | time | YES | | CricCity manual |
| format | text | NO | | Cricsheet |
| gender | text | YES | | Cricsheet |
| match_type | text | YES | | Cricsheet |
| match_type_number | int | YES | | Cricsheet |
| event_name | text | YES | | Cricsheet |
| match_number | text | YES | | Cricsheet |
| stage | text | YES | | Cricsheet |
| group_name | text | YES | | Cricsheet |
| city | text | YES | | Cricsheet |
| toss_winner_id | uuid | YES | FK -> teams | Cricsheet |
| toss_decision | text | YES | | Cricsheet |
| winner_id | uuid | YES | FK -> teams | Cricsheet |
| result_type | text | YES | | Cricsheet |
| win_by_runs | int | YES | | Cricsheet |
| win_by_wickets | int | YES | | Cricsheet |
| win_by_innings | int | YES | | Cricsheet |
| method | text | YES | | Cricsheet |
| outcome_raw | jsonb | YES | | Cricsheet |
| player_of_match_id | uuid | YES | FK -> players | Cricsheet |
| player_of_match_second_id | uuid | YES | FK -> players | Cricsheet |
| status | text | YES | | CricCity manual |
| overs_per_side | int | YES | | Cricsheet |
| cricsheet_meta | jsonb | YES | | Cricsheet |

### match_players

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| match_id | uuid | NO | FK -> matches | Cricsheet |
| team_id | uuid | NO | FK -> teams | Cricsheet |
| player_id | uuid | NO | FK -> players | Cricsheet |
| is_playing_xi | boolean | YES | | Cricsheet |
| is_captain | boolean | YES | | Cricsheet / manual |
| is_keeper | boolean | YES | | Cricsheet / manual |
| is_substitute | boolean | YES | | Cricsheet |
| batting_position | int | YES | | Cricsheet |

### match_officials

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| match_id | uuid | NO | FK -> matches | Cricsheet |
| official_name | text | NO | | Cricsheet |
| role | text | NO | | Cricsheet |
| player_id | uuid | YES | FK -> players | CricCity manual |
| cricsheet_id | text | YES | | Cricsheet |

### innings

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| match_id | uuid | NO | FK -> matches | Cricsheet |
| innings_number | int | NO | | Cricsheet |
| batting_team_id | uuid | NO | FK -> teams | Cricsheet |
| bowling_team_id | uuid | NO | FK -> teams | Cricsheet |
| target_runs | int | YES | | Cricsheet |
| target_overs | numeric | YES | | Cricsheet |
| is_super_over | boolean | YES | | Cricsheet |
| declared | boolean | YES | | Cricsheet |
| forfeited | boolean | YES | | Cricsheet |
| powerplay_info | jsonb | YES | | Cricsheet |
| cricsheet_meta | jsonb | YES | | Cricsheet |

### deliveries

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| match_id | uuid | NO | FK -> matches | Cricsheet |
| innings_id | uuid | NO | FK -> innings | Cricsheet |
| over_number | int | NO | | Cricsheet |
| ball_number | int | NO | | Cricsheet |
| ball_display | text | YES | | derived |
| batter_id | uuid | NO | FK -> players | Cricsheet |
| non_striker_id | uuid | NO | FK -> players | Cricsheet |
| bowler_id | uuid | NO | FK -> players | Cricsheet |
| batter_runs | int | NO | | Cricsheet |
| extras_runs | int | NO | | Cricsheet |
| total_runs | int | NO | | Cricsheet |
| is_wide | boolean | YES | | Cricsheet |
| is_noball | boolean | YES | | Cricsheet |
| is_bye | boolean | YES | | Cricsheet |
| is_legbye | boolean | YES | | Cricsheet |
| is_penalty | boolean | YES | | Cricsheet |
| wide_runs | int | YES | | Cricsheet |
| noball_runs | int | YES | | Cricsheet |
| bye_runs | int | YES | | Cricsheet |
| legbye_runs | int | YES | | Cricsheet |
| penalty_runs | int | YES | | Cricsheet |
| is_wicket | boolean | YES | | Cricsheet |
| wicket_kind | text | YES | | Cricsheet |
| player_out_id | uuid | YES | FK -> players | Cricsheet |
| fielders | jsonb | YES | | Cricsheet |
| has_review | boolean | YES | | Cricsheet |
| review_by | text | YES | | Cricsheet |
| review_decision | text | YES | | Cricsheet |
| review_type | text | YES | | Cricsheet |
| review_umpires_call | boolean | YES | | Cricsheet |
| powerplay_type | text | YES | | Cricsheet |
| cricsheet_meta | jsonb | YES | | Cricsheet |

### season_teams

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| season_id | uuid | NO | FK -> seasons | derived / manual |
| team_id | uuid | NO | FK -> teams | derived / manual |

### season_squads

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| season_id | uuid | NO | FK -> seasons | CricCity manual |
| team_id | uuid | NO | FK -> teams | CricCity manual |
| player_id | uuid | NO | FK -> players | CricCity manual |
| is_captain | boolean | YES | | CricCity manual |
| is_wicketkeeper | boolean | YES | | CricCity manual |
| jersey_number | int | YES | | CricCity manual |
| squad_role | text | YES | | CricCity manual |
| is_overseas | boolean | YES | | CricCity manual |
| added_date | date | YES | | CricCity manual |
| removed_date | date | YES | | CricCity manual |

### season_standings

| Column | Type | Nullable | PK/FK | Source |
|---|---|---|---|---|
| id | uuid | NO | PK | auto |
| season_id | uuid | NO | FK -> seasons | official source |
| team_id | uuid | NO | FK -> teams | official source |
| position | int | YES | | official source |
| played | int | YES | | official source |
| won | int | YES | | official source |
| lost | int | YES | | official source |
| tied | int | YES | | official source |
| no_result | int | YES | | official source |
| points | numeric | YES | | official source |
| net_run_rate | numeric | YES | | official source |
| bonus_points | numeric | YES | | official source |
| penalty_points | numeric | YES | | official source |
| qualified | boolean | YES | | official source |

---

## 3. Relationships

```
leagues
  └── seasons
        ├── season_teams ── teams
        ├── season_squads ── players
        ├── season_standings ── teams
        └── matches
              ├── team_a ── teams
              ├── team_b ── teams
              ├── venue ── venues
              ├── match_players ── players, teams
              ├── match_officials
              └── innings
                    └── deliveries
                          ├── batter ── players
                          ├── bowler ── players
                          ├── non_striker ── players
                          └── player_out ── players
```

Key relationship paths:
- **League → Season → Match → Innings → Delivery** (the main drill-down)
- **Team → Match** (via team_a_id / team_b_id)
- **Player → Delivery** (via batter_id / bowler_id — all stats derived here)
- **Player → Match** (via match_players)
- **Venue → Match** (via venue_id)

---

## 4. Frontend Page → Table Mapping

| Frontend Page | Tables Used |
|---|---|
| **League overview** | `leagues` + `seasons` |
| **League seasons** | `seasons` WHERE league_id = ? |
| **League fixtures** | `matches` WHERE season_id = ? AND status = 'scheduled' |
| **League results** | `matches` WHERE season_id = ? AND status = 'completed' |
| **League points table** | `season_standings` + `teams` |
| **League teams** | `season_teams` + `teams` |
| **League history** | `seasons` + `matches` (winners per season) |
| **League records** | `deliveries` + `innings` + `matches` + `players` (queried/aggregated at read time) |
| | |
| **Match page** | `matches` + `teams` + `venues` |
| **Match scorecard** | `matches` + `innings` + `deliveries` + `players` |
| **Playing XI** | `match_players` + `players` + `teams` |
| **Ball-by-ball** | `deliveries` + `players` (ordered by over_number, ball_number) |
| **Toss** | `matches` (toss_winner_id, toss_decision) |
| **Umpires / Referee** | `match_officials` |
| **Player of the Match** | `matches` (player_of_match_id) + `players` |
| **Partnerships** | `deliveries` (aggregate runs between wickets per batting pair) |
| **Fall of wickets** | `deliveries` WHERE is_wicket = true (running total) |
| **Reviews / DRS** | `deliveries` WHERE has_review = true |
| **Powerplays** | `deliveries` (filter by over_number ranges or powerplay_type) |
| **Match result** | `matches` (winner_id, result_type, win_by_*) |
| | |
| **Team overview** | `teams` |
| **Team squad** | `season_squads` + `players` |
| **Team fixtures** | `matches` WHERE (team_a_id OR team_b_id) = ? AND status = 'scheduled' |
| **Team results** | `matches` WHERE (team_a_id OR team_b_id) = ? AND status = 'completed' |
| **Team players** | `match_players` + `players` (DISTINCT players for a team) |
| **Team history** | `matches` + `seasons` (team's performance across seasons) |
| | |
| **Player profile** | `players` |
| **Player match history** | `match_players` + `matches` |
| **Player batting scorecards** | `deliveries` WHERE batter_id = ? (aggregate per innings) |
| **Player bowling scorecards** | `deliveries` WHERE bowler_id = ? (aggregate per innings) |
| **Teams played for** | `match_players` (DISTINCT team_id for player) |
| **Match appearances** | `match_players` WHERE player_id = ? |
| | |
| **Venue overview** | `venues` |
| **Venue matches** | `matches` WHERE venue_id = ? |
| **Venue teams** | `matches` WHERE venue_id = ? (DISTINCT teams) |
| **Venue information** | `venues` |
| | |
| **Head-to-Head** | `matches` WHERE teams = A & B (filter + aggregate) |
| **H2H fixtures** | `matches` WHERE teams = A & B AND status = 'scheduled' |
| **H2H results** | `matches` WHERE teams = A & B AND status = 'completed' |

---

## 5. Missing Frontend Data (Not in Cricsheet)

| Data | Needed For | Source Required |
|---|---|---|
| Team logos | Team cards, match pages | CricCity manual upload |
| Team short names (MI, CSK) | Compact UI | CricCity manual |
| Player photos | Player profiles | CricCity manual upload |
| Player bio / DOB / nationality | Player profiles | CricCity manual or external API |
| Batting/bowling style | Player profiles | CricCity manual or external API |
| Venue images | Venue cards | CricCity manual upload |
| Venue capacity | Venue info | CricCity manual |
| Venue coordinates | Maps | CricCity manual |
| Season start/end dates | Season display | CricCity manual |
| Points table (official) | League standings | Official league source / manual |
| Bonus/penalty points | Points table | Official league source |
| NRR (official) | Points table | Official league source |
| News articles | News section | CricCity editorial |
| Captain/WK per match | Playing XI badges | Partially Cricsheet, partially manual |
| Jersey numbers | Squad page | CricCity manual |
| League descriptions | League overview | CricCity manual |
| Match start times | Match page | CricCity manual or external |

---

## 6. What Is NOT in This Schema

The following are explicitly excluded. They must be derived via SQL queries or materialized views at application level:

- Player career statistics (batting avg, strike rate, wickets, economy)
- Player season statistics
- Team statistics (wins, losses, highest score)
- Venue statistics (avg first innings score, win by batting first %)
- Head-to-head statistics
- Batting records (most runs, highest score, most centuries)
- Bowling records (most wickets, best figures, best economy)
- League records
- Calculated scorecards (these are aggregated from deliveries)
- Calculated partnerships (aggregated from deliveries between wickets)
- Calculated points tables (use season_standings for official data)
- Player rankings
- Match statistics summaries

All of these can be computed from `deliveries` + `innings` + `matches` + `players` using SQL aggregation queries, views, or materialized views.
