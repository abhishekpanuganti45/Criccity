/**
 * Derives a URL-safe season slug from a Cricsheet season string.
 *
 * "2022/23" → "2023"  (cross-year: use end year)
 * "2023/24" → "2024"
 * "2024"    → "2024"  (single year: pass through)
 */
export function seasonUrlSlug(season: string): string {
  if (!season) return ""
  const trimmed = season.trim()
  const crossYear = trimmed.match(/^(\d{2,4})\s*\/\s*(\d{2,4})$/)
  if (crossYear) {
    const endPart = crossYear[2]
    if (endPart.length === 2) {
      const startCentury = crossYear[1].slice(0, 2)
      return `${startCentury}${endPart}`
    }
    return endPart
  }
  const singleYear = trimmed.match(/^\d{4}$/)
  if (singleYear) return trimmed
  return trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}
