import { NextResponse } from "next/server"

const INDEXNOW_KEY = process.env.INDEXNOW_KEY ?? ""
const INDEXNOW_SECRET = process.env.INDEXNOW_SECRET ?? ""
const SITE_HOST = "www.criccity.in"

export async function POST(request: Request) {
  if (!INDEXNOW_KEY) {
    return NextResponse.json({ error: "IndexNow not configured" }, { status: 503 })
  }

  const authHeader = request.headers.get("authorization")
  if (!INDEXNOW_SECRET || authHeader !== `Bearer ${INDEXNOW_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { urls?: string[] }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const urls = body.urls
  if (!Array.isArray(urls) || urls.length === 0) {
    return NextResponse.json({ error: "urls array required" }, { status: 400 })
  }

  const fullUrls = urls.map((u) =>
    u.startsWith("http") ? u : `https://${SITE_HOST}${u.startsWith("/") ? "" : "/"}${u}`
  )

  const capped = fullUrls.slice(0, 10000)

  const payload = {
    host: SITE_HOST,
    key: INDEXNOW_KEY,
    keyLocation: `https://${SITE_HOST}/${INDEXNOW_KEY}.txt`,
    urlList: capped,
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  })

  return NextResponse.json({
    submitted: capped.length,
    status: res.status,
    ok: res.status >= 200 && res.status < 300,
  })
}

export async function GET() {
  return NextResponse.json({
    configured: !!INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY ? `https://${SITE_HOST}/${INDEXNOW_KEY}.txt` : null,
  })
}
