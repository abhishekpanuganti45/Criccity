import type { RankingFormat, RankingCategory, TeamRanking, PlayerRanking } from "./types"
import { getTeamRankings, getBattingRankings, getBowlingRankings, getAllRounderRankings } from "./data"

export async function fetchTeamRankings(format: RankingFormat): Promise<TeamRanking[]> {
  return getTeamRankings(format)
}

export async function fetchPlayerRankings(
  category: Exclude<RankingCategory, "teams">,
  format: RankingFormat
): Promise<PlayerRanking[]> {
  switch (category) {
    case "batting":
      return getBattingRankings(format)
    case "bowling":
      return getBowlingRankings(format)
    case "all-rounders":
      return getAllRounderRankings(format)
  }
}
