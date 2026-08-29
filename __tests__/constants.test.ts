import { describe, it, expect } from "vitest"
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, TWITTER_HANDLE, SOCIAL_URLS, CONTACT_EMAIL } from "@/lib/constants"

describe("constants", () => {
  it("SITE_URL is a valid HTTPS URL", () => {
    expect(SITE_URL).toMatch(/^https:\/\//)
  })

  it("SITE_NAME is defined", () => {
    expect(SITE_NAME).toBe("CricCity")
  })

  it("SITE_DESCRIPTION is non-empty", () => {
    expect(SITE_DESCRIPTION.length).toBeGreaterThan(0)
  })

  it("TWITTER_HANDLE starts with @", () => {
    expect(TWITTER_HANDLE).toMatch(/^@/)
  })

  it("SOCIAL_URLS has required platforms", () => {
    expect(SOCIAL_URLS).toHaveProperty("twitter")
    expect(SOCIAL_URLS).toHaveProperty("instagram")
    expect(SOCIAL_URLS).toHaveProperty("youtube")
  })

  it("CONTACT_EMAIL is a valid email format", () => {
    expect(CONTACT_EMAIL).toMatch(/.+@.+\..+/)
  })
})
