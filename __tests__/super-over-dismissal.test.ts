import { describe, it, expect } from "vitest"
import { formatDismissalLabel } from "../lib/cricket-utils"

// --- Case A: Super-over innings must not appear as the team's normal score ---

describe("super-over filtering in match cards", () => {
  const innings = [
    { batting_team_id: "team-a", is_super_over: false, total_runs: 180, total_wickets: 6 },
    { batting_team_id: "team-b", is_super_over: false, total_runs: 175, total_wickets: 8 },
    { batting_team_id: "team-a", is_super_over: true, total_runs: 15, total_wickets: 1 },
    { batting_team_id: "team-b", is_super_over: true, total_runs: 12, total_wickets: 2 },
  ]

  it("finds only the normal innings for each team when filtering !is_super_over", () => {
    const teamANormal = innings.find(
      (i) => i.batting_team_id === "team-a" && !i.is_super_over
    )
    const teamBNormal = innings.find(
      (i) => i.batting_team_id === "team-b" && !i.is_super_over
    )
    expect(teamANormal).toBeDefined()
    expect(teamANormal!.total_runs).toBe(180)
    expect(teamBNormal).toBeDefined()
    expect(teamBNormal!.total_runs).toBe(175)
  })

  it("without the filter, could return super-over innings instead", () => {
    const allTeamA = innings.filter((i) => i.batting_team_id === "team-a")
    expect(allTeamA).toHaveLength(2)
    expect(allTeamA.some((i) => i.is_super_over)).toBe(true)
  })
})

// --- Case B: H2H highest/lowest must exclude super overs ---

describe("H2H stats exclude super overs", () => {
  const innings = [
    { batting_team_id: "x", is_super_over: false, total_runs: 200 },
    { batting_team_id: "x", is_super_over: false, total_runs: 150 },
    { batting_team_id: "x", is_super_over: true, total_runs: 18 },
    { batting_team_id: "y", is_super_over: false, total_runs: 190 },
    { batting_team_id: "y", is_super_over: true, total_runs: 10 },
  ]

  it("highest score for team x excludes super over", () => {
    const normal = innings.filter(
      (i) => i.batting_team_id === "x" && !i.is_super_over
    )
    const highest = Math.max(...normal.map((i) => i.total_runs))
    expect(highest).toBe(200)
  })

  it("lowest score for team x excludes super over", () => {
    const normal = innings.filter(
      (i) => i.batting_team_id === "x" && !i.is_super_over
    )
    const lowest = Math.min(...normal.map((i) => i.total_runs))
    expect(lowest).toBe(150)
  })

  it("without filter, super over distorts lowest", () => {
    const all = innings.filter((i) => i.batting_team_id === "x")
    const lowest = Math.min(...all.map((i) => i.total_runs))
    expect(lowest).toBe(18)
  })
})

// --- Case C: Venue/team stats exclude super overs ---

describe("venue/team stats exclude super overs", () => {
  const innings = [
    { is_super_over: false, total_runs: 220 },
    { is_super_over: false, total_runs: 140 },
    { is_super_over: true, total_runs: 15 },
  ]

  it("highest total excludes super over", () => {
    const normal = innings.filter((i) => !i.is_super_over)
    const highest = Math.max(...normal.map((i) => i.total_runs))
    expect(highest).toBe(220)
  })

  it("lowest total excludes super over", () => {
    const normal = innings.filter((i) => !i.is_super_over)
    const lowest = Math.min(...normal.map((i) => i.total_runs))
    expect(lowest).toBe(140)
  })

  it("average excludes super over", () => {
    const normal = innings.filter((i) => !i.is_super_over)
    const avg = normal.reduce((s, i) => s + i.total_runs, 0) / normal.length
    expect(avg).toBe(180)
  })
})

// --- Case D: Dismissal label formatting ---

describe("formatDismissalLabel", () => {
  it("formats retired_not_out correctly", () => {
    expect(formatDismissalLabel("retired_not_out")).toBe("Retired Not Out")
  })

  it("formats retired_out correctly", () => {
    expect(formatDismissalLabel("retired_out")).toBe("Retired Out")
  })

  it("formats retired_hurt correctly", () => {
    expect(formatDismissalLabel("retired_hurt")).toBe("Retired Hurt")
  })

  it("formats obstructing_the_field correctly", () => {
    expect(formatDismissalLabel("obstructing_the_field")).toBe("Obstructing the Field")
  })

  it("formats timed_out correctly", () => {
    expect(formatDismissalLabel("timed_out")).toBe("Timed Out")
  })

  it("formats standard dismissals", () => {
    expect(formatDismissalLabel("bowled")).toBe("Bowled")
    expect(formatDismissalLabel("caught")).toBe("Caught")
    expect(formatDismissalLabel("lbw")).toBe("LBW")
    expect(formatDismissalLabel("run_out")).toBe("Run Out")
    expect(formatDismissalLabel("stumped")).toBe("Stumped")
    expect(formatDismissalLabel("hit_wicket")).toBe("Hit Wicket")
    expect(formatDismissalLabel("caught_and_bowled")).toBe("Caught and Bowled")
  })

  it("falls back to title-cased underscore replacement for unknown types", () => {
    expect(formatDismissalLabel("some_new_type")).toBe("Some New Type")
  })
})
