import type { TeamRanking, PlayerRanking, RankingFormat } from "./types"

const TEAM_RANKINGS: Record<RankingFormat, TeamRanking[]> = {
  test: [
    { rank: 1, team: "India", shortName: "IND", country: "India", countryCode: "IN", matches: 48, points: 13008, rating: 271 },
    { rank: 2, team: "Australia", shortName: "AUS", country: "Australia", countryCode: "AU", matches: 45, points: 12060, rating: 268 },
    { rank: 3, team: "England", shortName: "ENG", country: "England", countryCode: "GB", matches: 42, points: 10710, rating: 255 },
    { rank: 4, team: "South Africa", shortName: "SA", country: "South Africa", countryCode: "ZA", matches: 30, points: 7170, rating: 239 },
    { rank: 5, team: "New Zealand", shortName: "NZ", country: "New Zealand", countryCode: "NZ", matches: 32, points: 7072, rating: 221 },
    { rank: 6, team: "Sri Lanka", shortName: "SL", country: "Sri Lanka", countryCode: "LK", matches: 33, points: 6633, rating: 201 },
    { rank: 7, team: "Pakistan", shortName: "PAK", country: "Pakistan", countryCode: "PK", matches: 34, points: 6460, rating: 190 },
    { rank: 8, team: "West Indies", shortName: "WI", country: "West Indies", countryCode: "WI", matches: 28, points: 4732, rating: 169 },
    { rank: 9, team: "Bangladesh", shortName: "BAN", country: "Bangladesh", countryCode: "BD", matches: 26, points: 3094, rating: 119 },
    { rank: 10, team: "Ireland", shortName: "IRE", country: "Ireland", countryCode: "IE", matches: 12, points: 780, rating: 65 },
    { rank: 11, team: "Afghanistan", shortName: "AFG", country: "Afghanistan", countryCode: "AF", matches: 10, points: 540, rating: 54 },
    { rank: 12, team: "Zimbabwe", shortName: "ZIM", country: "Zimbabwe", countryCode: "ZW", matches: 14, points: 546, rating: 39 },
  ],
  odi: [
    { rank: 1, team: "India", shortName: "IND", country: "India", countryCode: "IN", matches: 52, points: 6292, rating: 121 },
    { rank: 2, team: "Australia", shortName: "AUS", country: "Australia", countryCode: "AU", matches: 44, points: 5236, rating: 119 },
    { rank: 3, team: "South Africa", shortName: "SA", country: "South Africa", countryCode: "ZA", matches: 36, points: 4140, rating: 115 },
    { rank: 4, team: "England", shortName: "ENG", country: "England", countryCode: "GB", matches: 46, points: 5106, rating: 111 },
    { rank: 5, team: "New Zealand", shortName: "NZ", country: "New Zealand", countryCode: "NZ", matches: 38, points: 4066, rating: 107 },
    { rank: 6, team: "Pakistan", shortName: "PAK", country: "Pakistan", countryCode: "PK", matches: 40, points: 4080, rating: 102 },
    { rank: 7, team: "Bangladesh", shortName: "BAN", country: "Bangladesh", countryCode: "BD", matches: 36, points: 3348, rating: 93 },
    { rank: 8, team: "Sri Lanka", shortName: "SL", country: "Sri Lanka", countryCode: "LK", matches: 42, points: 3780, rating: 90 },
    { rank: 9, team: "Afghanistan", shortName: "AFG", country: "Afghanistan", countryCode: "AF", matches: 28, points: 2408, rating: 86 },
    { rank: 10, team: "West Indies", shortName: "WI", country: "West Indies", countryCode: "WI", matches: 34, points: 2652, rating: 78 },
    { rank: 11, team: "Ireland", shortName: "IRE", country: "Ireland", countryCode: "IE", matches: 24, points: 1464, rating: 61 },
    { rank: 12, team: "Zimbabwe", shortName: "ZIM", country: "Zimbabwe", countryCode: "ZW", matches: 26, points: 1404, rating: 54 },
  ],
  t20i: [
    { rank: 1, team: "India", shortName: "IND", country: "India", countryCode: "IN", matches: 50, points: 13250, rating: 265 },
    { rank: 2, team: "England", shortName: "ENG", country: "England", countryCode: "GB", matches: 46, points: 11914, rating: 259 },
    { rank: 3, team: "Australia", shortName: "AUS", country: "Australia", countryCode: "AU", matches: 42, points: 10626, rating: 253 },
    { rank: 4, team: "South Africa", shortName: "SA", country: "South Africa", countryCode: "ZA", matches: 38, points: 9310, rating: 245 },
    { rank: 5, team: "West Indies", shortName: "WI", country: "West Indies", countryCode: "WI", matches: 40, points: 9400, rating: 235 },
    { rank: 6, team: "New Zealand", shortName: "NZ", country: "New Zealand", countryCode: "NZ", matches: 36, points: 8100, rating: 225 },
    { rank: 7, team: "Pakistan", shortName: "PAK", country: "Pakistan", countryCode: "PK", matches: 44, points: 9460, rating: 215 },
    { rank: 8, team: "Sri Lanka", shortName: "SL", country: "Sri Lanka", countryCode: "LK", matches: 38, points: 7600, rating: 200 },
    { rank: 9, team: "Afghanistan", shortName: "AFG", country: "Afghanistan", countryCode: "AF", matches: 30, points: 5550, rating: 185 },
    { rank: 10, team: "Bangladesh", shortName: "BAN", country: "Bangladesh", countryCode: "BD", matches: 34, points: 5780, rating: 170 },
    { rank: 11, team: "Scotland", shortName: "SCO", country: "Scotland", countryCode: "SC", matches: 22, points: 3080, rating: 140 },
    { rank: 12, team: "Ireland", shortName: "IRE", country: "Ireland", countryCode: "IE", matches: 26, points: 3380, rating: 130 },
  ],
}

const BATTING_RANKINGS: Record<RankingFormat, PlayerRanking[]> = {
  test: [
    { rank: 1, name: "Joe Root", country: "England", countryCode: "GB", points: 897 },
    { rank: 2, name: "Kane Williamson", country: "New Zealand", countryCode: "NZ", points: 879 },
    { rank: 3, name: "Marnus Labuschagne", country: "Australia", countryCode: "AU", points: 861 },
    { rank: 4, name: "Steve Smith", country: "Australia", countryCode: "AU", points: 845 },
    { rank: 5, name: "Yashasvi Jaiswal", country: "India", countryCode: "IN", points: 838 },
    { rank: 6, name: "Daryl Mitchell", country: "New Zealand", countryCode: "NZ", points: 821 },
    { rank: 7, name: "Harry Brook", country: "England", countryCode: "GB", points: 803 },
    { rank: 8, name: "Babar Azam", country: "Pakistan", countryCode: "PK", points: 790 },
    { rank: 9, name: "Rishabh Pant", country: "India", countryCode: "IN", points: 776 },
    { rank: 10, name: "Travis Head", country: "Australia", countryCode: "AU", points: 769 },
  ],
  odi: [
    { rank: 1, name: "Babar Azam", country: "Pakistan", countryCode: "PK", points: 873 },
    { rank: 2, name: "Virat Kohli", country: "India", countryCode: "IN", points: 857 },
    { rank: 3, name: "Shubman Gill", country: "India", countryCode: "IN", points: 841 },
    { rank: 4, name: "Rohit Sharma", country: "India", countryCode: "IN", points: 825 },
    { rank: 5, name: "Quinton de Kock", country: "South Africa", countryCode: "ZA", points: 811 },
    { rank: 6, name: "Fakhar Zaman", country: "Pakistan", countryCode: "PK", points: 794 },
    { rank: 7, name: "Dawid Malan", country: "England", countryCode: "GB", points: 780 },
    { rank: 8, name: "Steve Smith", country: "Australia", countryCode: "AU", points: 768 },
    { rank: 9, name: "Travis Head", country: "Australia", countryCode: "AU", points: 755 },
    { rank: 10, name: "Pathum Nissanka", country: "Sri Lanka", countryCode: "LK", points: 741 },
  ],
  t20i: [
    { rank: 1, name: "Suryakumar Yadav", country: "India", countryCode: "IN", points: 892 },
    { rank: 2, name: "Phil Salt", country: "England", countryCode: "GB", points: 871 },
    { rank: 3, name: "Travis Head", country: "Australia", countryCode: "AU", points: 854 },
    { rank: 4, name: "Mohammad Rizwan", country: "Pakistan", countryCode: "PK", points: 838 },
    { rank: 5, name: "Babar Azam", country: "Pakistan", countryCode: "PK", points: 820 },
    { rank: 6, name: "Aiden Markram", country: "South Africa", countryCode: "ZA", points: 804 },
    { rank: 7, name: "Nicholas Pooran", country: "West Indies", countryCode: "WI", points: 789 },
    { rank: 8, name: "Ibrahim Zadran", country: "Afghanistan", countryCode: "AF", points: 771 },
    { rank: 9, name: "Devon Conway", country: "New Zealand", countryCode: "NZ", points: 756 },
    { rank: 10, name: "Sikandar Raza", country: "Zimbabwe", countryCode: "ZW", points: 740 },
  ],
}

const BOWLING_RANKINGS: Record<RankingFormat, PlayerRanking[]> = {
  test: [
    { rank: 1, name: "Jasprit Bumrah", country: "India", countryCode: "IN", points: 904 },
    { rank: 2, name: "Pat Cummins", country: "Australia", countryCode: "AU", points: 883 },
    { rank: 3, name: "Kagiso Rabada", country: "South Africa", countryCode: "ZA", points: 865 },
    { rank: 4, name: "R Ashwin", country: "India", countryCode: "IN", points: 847 },
    { rank: 5, name: "Josh Hazlewood", country: "Australia", countryCode: "AU", points: 830 },
    { rank: 6, name: "Nathan Lyon", country: "Australia", countryCode: "AU", points: 812 },
    { rank: 7, name: "Mitchell Starc", country: "Australia", countryCode: "AU", points: 798 },
    { rank: 8, name: "Marco Jansen", country: "South Africa", countryCode: "ZA", points: 785 },
    { rank: 9, name: "Matt Henry", country: "New Zealand", countryCode: "NZ", points: 770 },
    { rank: 10, name: "Shaheen Afridi", country: "Pakistan", countryCode: "PK", points: 758 },
  ],
  odi: [
    { rank: 1, name: "Josh Hazlewood", country: "Australia", countryCode: "AU", points: 868 },
    { rank: 2, name: "Jasprit Bumrah", country: "India", countryCode: "IN", points: 851 },
    { rank: 3, name: "Shaheen Afridi", country: "Pakistan", countryCode: "PK", points: 835 },
    { rank: 4, name: "Trent Boult", country: "New Zealand", countryCode: "NZ", points: 819 },
    { rank: 5, name: "Mohammed Siraj", country: "India", countryCode: "IN", points: 803 },
    { rank: 6, name: "Adam Zampa", country: "Australia", countryCode: "AU", points: 789 },
    { rank: 7, name: "Mitchell Starc", country: "Australia", countryCode: "AU", points: 774 },
    { rank: 8, name: "Matheesha Pathirana", country: "Sri Lanka", countryCode: "LK", points: 760 },
    { rank: 9, name: "Rashid Khan", country: "Afghanistan", countryCode: "AF", points: 746 },
    { rank: 10, name: "Kuldeep Yadav", country: "India", countryCode: "IN", points: 731 },
  ],
  t20i: [
    { rank: 1, name: "Rashid Khan", country: "Afghanistan", countryCode: "AF", points: 887 },
    { rank: 2, name: "Adil Rashid", country: "England", countryCode: "GB", points: 865 },
    { rank: 3, name: "Wanindu Hasaranga", country: "Sri Lanka", countryCode: "LK", points: 849 },
    { rank: 4, name: "Anrich Nortje", country: "South Africa", countryCode: "ZA", points: 832 },
    { rank: 5, name: "Jasprit Bumrah", country: "India", countryCode: "IN", points: 816 },
    { rank: 6, name: "Josh Hazlewood", country: "Australia", countryCode: "AU", points: 800 },
    { rank: 7, name: "Shaheen Afridi", country: "Pakistan", countryCode: "PK", points: 785 },
    { rank: 8, name: "Tim Southee", country: "New Zealand", countryCode: "NZ", points: 770 },
    { rank: 9, name: "Akeal Hosein", country: "West Indies", countryCode: "WI", points: 755 },
    { rank: 10, name: "Arshdeep Singh", country: "India", countryCode: "IN", points: 740 },
  ],
}

const ALL_ROUNDER_RANKINGS: Record<RankingFormat, PlayerRanking[]> = {
  test: [
    { rank: 1, name: "Ravindra Jadeja", country: "India", countryCode: "IN", points: 478 },
    { rank: 2, name: "R Ashwin", country: "India", countryCode: "IN", points: 451 },
    { rank: 3, name: "Ben Stokes", country: "England", countryCode: "GB", points: 434 },
    { rank: 4, name: "Cameron Green", country: "Australia", countryCode: "AU", points: 417 },
    { rank: 5, name: "Ravichandran Ashwin", country: "India", countryCode: "IN", points: 403 },
    { rank: 6, name: "Mitchell Starc", country: "Australia", countryCode: "AU", points: 389 },
    { rank: 7, name: "Marco Jansen", country: "South Africa", countryCode: "ZA", points: 375 },
    { rank: 8, name: "Jason Holder", country: "West Indies", countryCode: "WI", points: 361 },
    { rank: 9, name: "Mehidy Hasan Miraz", country: "Bangladesh", countryCode: "BD", points: 348 },
    { rank: 10, name: "Kyle Jamieson", country: "New Zealand", countryCode: "NZ", points: 335 },
  ],
  odi: [
    { rank: 1, name: "Shakib Al Hasan", country: "Bangladesh", countryCode: "BD", points: 402 },
    { rank: 2, name: "Hardik Pandya", country: "India", countryCode: "IN", points: 385 },
    { rank: 3, name: "Glenn Maxwell", country: "Australia", countryCode: "AU", points: 371 },
    { rank: 4, name: "Sikandar Raza", country: "Zimbabwe", countryCode: "ZW", points: 358 },
    { rank: 5, name: "Marco Jansen", country: "South Africa", countryCode: "ZA", points: 344 },
    { rank: 6, name: "Wanindu Hasaranga", country: "Sri Lanka", countryCode: "LK", points: 330 },
    { rank: 7, name: "Mitchell Marsh", country: "Australia", countryCode: "AU", points: 317 },
    { rank: 8, name: "Shadab Khan", country: "Pakistan", countryCode: "PK", points: 304 },
    { rank: 9, name: "Ravindra Jadeja", country: "India", countryCode: "IN", points: 291 },
    { rank: 10, name: "Rashid Khan", country: "Afghanistan", countryCode: "AF", points: 278 },
  ],
  t20i: [
    { rank: 1, name: "Hardik Pandya", country: "India", countryCode: "IN", points: 395 },
    { rank: 2, name: "Wanindu Hasaranga", country: "Sri Lanka", countryCode: "LK", points: 379 },
    { rank: 3, name: "Shakib Al Hasan", country: "Bangladesh", countryCode: "BD", points: 365 },
    { rank: 4, name: "Glenn Maxwell", country: "Australia", countryCode: "AU", points: 351 },
    { rank: 5, name: "Sikandar Raza", country: "Zimbabwe", countryCode: "ZW", points: 337 },
    { rank: 6, name: "Mohammad Nabi", country: "Afghanistan", countryCode: "AF", points: 324 },
    { rank: 7, name: "Shadab Khan", country: "Pakistan", countryCode: "PK", points: 310 },
    { rank: 8, name: "Marcus Stoinis", country: "Australia", countryCode: "AU", points: 297 },
    { rank: 9, name: "Liam Livingstone", country: "England", countryCode: "GB", points: 284 },
    { rank: 10, name: "Mitchell Marsh", country: "Australia", countryCode: "AU", points: 271 },
  ],
}

export function getTeamRankings(format: RankingFormat): TeamRanking[] {
  return TEAM_RANKINGS[format] ?? []
}

export function getBattingRankings(format: RankingFormat): PlayerRanking[] {
  return BATTING_RANKINGS[format] ?? []
}

export function getBowlingRankings(format: RankingFormat): PlayerRanking[] {
  return BOWLING_RANKINGS[format] ?? []
}

export function getAllRounderRankings(format: RankingFormat): PlayerRanking[] {
  return ALL_ROUNDER_RANKINGS[format] ?? []
}
