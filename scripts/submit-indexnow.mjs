#!/usr/bin/env node
/**
 * Submit all sitemap URLs to IndexNow in batches of 10,000.
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs                     # from local sitemap
 *   node scripts/submit-indexnow.mjs --live              # from live sitemap
 *
 * Requires env vars: INDEXNOW_KEY (or reads from public/*.txt)
 */

import { readFileSync, readdirSync } from "fs"
import { join } from "path"

const SITE_HOST = "www.criccity.in"
const BATCH_SIZE = 10_000

function getKey() {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY
  const pubDir = join(process.cwd(), "public")
  const keyFile = readdirSync(pubDir).find(
    (f) => /^[a-f0-9]{32}\.txt$/.test(f)
  )
  if (keyFile) return keyFile.replace(".txt", "")
  throw new Error("Set INDEXNOW_KEY env var or place key file in public/")
}

async function getSitemapUrls(live) {
  let xml
  if (live) {
    const res = await fetch(`https://${SITE_HOST}/sitemap-0.xml`)
    xml = await res.text()
  } else {
    xml = readFileSync(join(process.cwd(), "public", "sitemap-0.xml"), "utf8")
  }
  const urls = []
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    urls.push(match[1])
  }
  return urls
}

async function submitBatch(key, urls) {
  const payload = {
    host: SITE_HOST,
    key,
    keyLocation: `https://${SITE_HOST}/${key}.txt`,
    urlList: urls,
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  })

  return { status: res.status, ok: res.status >= 200 && res.status < 300 }
}

async function main() {
  const live = process.argv.includes("--live")
  const key = getKey()
  console.log(`IndexNow key: ${key}`)
  console.log(`Source: ${live ? "live sitemap" : "local sitemap"}`)

  const urls = await getSitemapUrls(live)
  console.log(`Found ${urls.length} URLs`)

  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE)
    console.log(`Submitting batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} URLs)...`)
    const result = await submitBatch(key, batch)
    console.log(`  Status: ${result.status} (${result.ok ? "OK" : "FAILED"})`)
  }

  console.log("Done.")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
