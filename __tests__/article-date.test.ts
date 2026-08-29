import { describe, it, expect } from "vitest"
import { formatArticleDate } from "@/lib/article-date"

describe("formatArticleDate", () => {
  it("formats a date-only string", () => {
    const result = formatArticleDate("2026-07-30")
    expect(result.display).toBe("30 Jul 2026")
    expect(result.iso).toBe("2026-07-30")
  })

  it("formats a date with time (T separator)", () => {
    const result = formatArticleDate("2026-07-30T18:30:00+05:30")
    expect(result.display).toMatch(/30 Jul 2026/)
    expect(result.display).toContain("·")
    expect(result.display).toMatch(/\d{1,2}:\d{2} (AM|PM)/)
    expect(result.iso).toBe("2026-07-30T18:30:00+05:30")
  })

  it("formats a human-readable date string", () => {
    const result = formatArticleDate("June 13, 2026")
    expect(result.display).toBe("13 Jun 2026")
    expect(result.iso).toBe("2026-06-13")
  })

  it("returns an ArticleDate with display and iso fields", () => {
    const result = formatArticleDate("2026-01-01")
    expect(result).toHaveProperty("display")
    expect(result).toHaveProperty("iso")
    expect(typeof result.display).toBe("string")
    expect(typeof result.iso).toBe("string")
  })
})
