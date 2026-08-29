const DISMISSAL_LABELS: Record<string, string> = {
  bowled: "Bowled",
  caught: "Caught",
  lbw: "LBW",
  run_out: "Run Out",
  stumped: "Stumped",
  hit_wicket: "Hit Wicket",
  retired_hurt: "Retired Hurt",
  retired_out: "Retired Out",
  retired_not_out: "Retired Not Out",
  obstructing_the_field: "Obstructing the Field",
  timed_out: "Timed Out",
  caught_and_bowled: "Caught and Bowled",
}

export function formatDismissalLabel(dismissalType: string): string {
  return DISMISSAL_LABELS[dismissalType] ?? dismissalType.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
}
