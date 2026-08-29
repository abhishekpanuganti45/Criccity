import { describe, it, expect } from "vitest"
import { breadcrumbJsonLd } from "@/lib/seo"

describe("breadcrumbJsonLd", () => {
  it("generates valid BreadcrumbList schema", () => {
    const result = breadcrumbJsonLd([
      { name: "Home", href: "/" },
      { name: "Blog", href: "/blog" },
      { name: "My Post" },
    ])

    expect(result["@context"]).toBe("https://schema.org")
    expect(result["@type"]).toBe("BreadcrumbList")
    expect(result.itemListElement).toHaveLength(3)
  })

  it("sets position starting at 1", () => {
    const result = breadcrumbJsonLd([
      { name: "Home", href: "/" },
      { name: "About" },
    ])

    expect(result.itemListElement[0].position).toBe(1)
    expect(result.itemListElement[1].position).toBe(2)
  })

  it("includes item URL with SITE_URL prefix when href is provided", () => {
    const result = breadcrumbJsonLd([{ name: "Home", href: "/" }])
    expect(result.itemListElement[0].item).toBe("https://www.criccity.in/")
  })

  it("omits item URL when href is not provided", () => {
    const result = breadcrumbJsonLd([{ name: "Current Page" }])
    expect(result.itemListElement[0]).not.toHaveProperty("item")
  })
})
