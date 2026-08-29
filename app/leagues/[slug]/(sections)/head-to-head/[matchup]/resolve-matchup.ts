import { cache } from "react"
import { getAllLeagueTeams } from "@/lib/supabase/league-queries"
import type { TeamRow } from "@/lib/supabase/league-queries"

interface ResolvedTeams {
  teamA: TeamRow
  teamB: TeamRow
}

export const resolveMatchupTeams = cache(
  async (matchup: string, leagueId: string): Promise<ResolvedTeams | null> => {
    const parts = matchup.split("-vs-")
    if (parts.length !== 2) return null

    const [shortA, shortB] = parts
    if (!shortA || !shortB) return null

    const teams = await getAllLeagueTeams(leagueId)

    const teamA = teams.find(
      (t) => t.short_name.toLowerCase() === shortA.toLowerCase()
    )
    const teamB = teams.find(
      (t) => t.short_name.toLowerCase() === shortB.toLowerCase()
    )

    if (!teamA || !teamB || teamA.id === teamB.id) return null

    return { teamA, teamB }
  }
)
