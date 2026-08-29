import { test, expect } from "@playwright/test"

test.describe("Smoke tests", () => {
  test("homepage loads and shows CricCity branding", async ({ page }) => {
    await page.goto("/")
    await expect(page).toHaveTitle(/CricCity/)
    await expect(page.getByRole("navigation", { name: "Main" }).getByText("CRICCITY")).toBeVisible()
  })

  test("blog page loads and shows articles", async ({ page }) => {
    await page.goto("/blog")
    await expect(page).toHaveTitle(/Blog/)
    await expect(page.locator("article, a[href^='/blog/']").first()).toBeVisible()
  })

  test("about page loads", async ({ page }) => {
    await page.goto("/about")
    await expect(page).toHaveTitle(/About/)
  })

  test("contact page loads", async ({ page }) => {
    await page.goto("/contact")
    await expect(page).toHaveTitle(/Contact/)
  })

  test("teams page loads", async ({ page }) => {
    await page.goto("/teams")
    await expect(page).toHaveTitle(/Teams/)
  })

  test("venues page loads", async ({ page }) => {
    await page.goto("/venues")
    await expect(page).toHaveTitle(/Venues/)
  })

  test("leagues page loads", async ({ page }) => {
    await page.goto("/leagues")
    await expect(page).toHaveTitle(/Leagues/)
  })

  test("rankings page loads", async ({ page }) => {
    await page.goto("/rankings/icc/men/batting/test")
    await expect(page).toHaveTitle(/Rankings/)
  })

  test("news page loads", async ({ page }) => {
    await page.goto("/news")
    await expect(page).toHaveTitle(/News/)
  })

  test("404 page shows for non-existent route", async ({ page }) => {
    await page.goto("/this-page-does-not-exist")
    await expect(page.locator("text=404").first()).toBeVisible()
  })
})

test.describe("Navigation", () => {
  test("navbar links are visible on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto("/")
    const nav = page.getByRole("navigation", { name: "Main" })
    await expect(nav).toBeVisible()
    await expect(nav.getByRole("link", { name: "Teams" })).toBeVisible()
    await expect(nav.getByRole("link", { name: "Blog" })).toBeVisible()
  })

  test("clicking a nav link navigates to the page", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto("/")
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About" }).click()
    await expect(page).toHaveURL(/\/about/)
  })
})

test.describe("Accessibility", () => {
  test("skip-to-content link is present and focusable", async ({ page }) => {
    await page.goto("/")
    const skipLink = page.locator("a[href='#main-content']")
    await expect(skipLink).toBeAttached()
    await skipLink.focus()
    await expect(skipLink).toBeVisible()
  })

  test("main content has skip target id", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("#main-content")).toBeAttached()
  })

  test("blog post page has article structure", async ({ page }) => {
    await page.goto("/blog")
    const firstPost = page.locator("a[href^='/blog/']").first()
    if (await firstPost.isVisible()) {
      const href = await firstPost.getAttribute("href")
      if (href) {
        await page.goto(href)
        await expect(page.locator("article")).toBeVisible()
      }
    }
  })
})
