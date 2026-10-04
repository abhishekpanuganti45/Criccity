import fs from "fs"
import path from "path"
import matter from "gray-matter"

const POSTS_DIR = path.join(process.cwd(), "content/posts")

export interface PostMeta {
  slug: string
  title: string
  date: string
  category: string
  excerpt: string
  coverImage: string
  description?: string
  author?: string
  updatedDate?: string
  time?: string
  tags?: string[]
  related?: { slug: string; title: string }[]
  faq?: { question: string; answer: string }[]
  stats?: unknown[]
  [key: string]: unknown
}

function readPostFile(slug: string): { data: Record<string, unknown>; content: string } | null {
  const filePath = path.join(POSTS_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, "utf-8")
  return matter(raw)
}

export function getAllSlugs(): string[] {
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(".mdx", ""))
}

export function getPostMeta(slug: string): PostMeta | null {
  const result = readPostFile(slug)
  if (!result) return null
  const { data } = result
  const dateStr = data.time ? `${data.date}T${data.time}` : String(data.date)
  return {
    slug,
    title: String(data.title ?? ""),
    date: dateStr,
    category: String(data.category ?? ""),
    excerpt: String(data.excerpt ?? ""),
    coverImage: String(data.coverImage ?? ""),
    description: data.description ? String(data.description) : undefined,
    author: data.author ? String(data.author) : undefined,
    updatedDate: data.updatedDate ? String(data.updatedDate) : undefined,
    time: data.time ? String(data.time) : undefined,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : undefined,
    related: Array.isArray(data.related) ? data.related : undefined,
    faq: Array.isArray(data.faq) ? data.faq : undefined,
    stats: Array.isArray(data.stats) ? data.stats : undefined,
  }
}

export function getPostContent(slug: string): string | null {
  const result = readPostFile(slug)
  if (!result) return null
  return result.content
}

export function getAllPosts(): PostMeta[] {
  const slugs = getAllSlugs()
  const posts = slugs
    .map((slug) => getPostMeta(slug))
    .filter((p): p is PostMeta => p !== null)
  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getLatestPosts(count = 3): PostMeta[] {
  return getAllPosts().slice(0, count)
}

export function getRelatedPosts(slug: string, count = 3): { slug: string; title: string }[] {
  const current = getPostMeta(slug)
  if (!current) return []
  if (current.related && current.related.length > 0) {
    return current.related
      .slice(0, count)
      .map((item) => {
        if (typeof item === "string") {
          const meta = getPostMeta(item)
          return { slug: item, title: meta?.title ?? item }
        }
        return item as { slug: string; title: string }
      })
      .filter((item) => getPostMeta(item.slug) !== null)
  }
  const all = getAllPosts().filter((p) => p.slug !== slug)
  const sameCategory = all.filter((p) => p.category === current.category)
  const pool = sameCategory.length > 0 ? sameCategory : all
  return pool.slice(0, count).map((p) => ({ slug: p.slug, title: p.title }))
}
