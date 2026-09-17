/**
 * Derives a URL-safe season slug from a Cricsheet season string.
 *
 * "2022/23" → "2022"  (cross-year: start year only)
 * "2023/24" → "2023"
 * "2024"    → "2024"  (single year: pass through)
 */
export function seasonUrlSlug(season: string): string {
  if (!season) return ""
  const trimmed = season.trim()
  const crossYear = trimmed.match(/^(\d{4})\s*\/\s*(\d{2,4})$/)
  if (crossYear) {
    return crossYear[1]
  }
  const singleYear = trimmed.match(/^\d{4}$/)
  if (singleYear) return trimmed
  return trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}
