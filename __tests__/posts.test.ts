import { describe, it, expect } from "vitest"
import { getAllSlugs, getPostMeta, getPostContent, getAllPosts, getLatestPosts } from "@/lib/posts"

describe("getAllSlugs", () => {
  it("returns an array of strings", () => {
    const slugs = getAllSlugs()
    expect(Array.isArray(slugs)).toBe(true)
    expect(slugs.length).toBeGreaterThan(0)
    slugs.forEach((s) => expect(typeof s).toBe("string"))
  })

  it("does not include .mdx extension", () => {
    const slugs = getAllSlugs()
    slugs.forEach((s) => expect(s).not.toContain(".mdx"))
  })
})

describe("getPostMeta", () => {
  it("returns null for a non-existent slug", () => {
    expect(getPostMeta("__nonexistent_slug__")).toBeNull()
  })

  it("returns PostMeta with required fields for a valid slug", () => {
    const slugs = getAllSlugs()
    const meta = getPostMeta(slugs[0])
    expect(meta).not.toBeNull()
    expect(meta!.title).toBeTruthy()
    expect(meta!.slug).toBe(slugs[0])
    expect(typeof meta!.date).toBe("string")
  })
})

describe("getPostContent", () => {
  it("returns null for a non-existent slug", () => {
    expect(getPostContent("__nonexistent_slug__")).toBeNull()
  })

  it("returns MDX content string for a valid slug", () => {
    const slugs = getAllSlugs()
    const content = getPostContent(slugs[0])
    expect(typeof content).toBe("string")
    expect(content!.length).toBeGreaterThan(0)
  })
})

describe("getAllPosts", () => {
  it("returns posts sorted by date descending", () => {
    const posts = getAllPosts()
    expect(posts.length).toBeGreaterThan(0)
    for (let i = 1; i < posts.length; i++) {
      expect(new Date(posts[i - 1].date).getTime()).toBeGreaterThanOrEqual(
        new Date(posts[i].date).getTime()
      )
    }
  })
})

describe("getLatestPosts", () => {
  it("returns at most `count` posts", () => {
    const posts = getLatestPosts(2)
    expect(posts.length).toBeLessThanOrEqual(2)
  })

  it("defaults to 3 posts", () => {
    const posts = getLatestPosts()
    expect(posts.length).toBeLessThanOrEqual(3)
  })
})
