export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "separator" }

export function parseArticleBody(body: string | null): ContentBlock[] {
  if (!body) return []

  const trimmed = body.trim()
  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as ContentBlock[]
      if (Array.isArray(parsed)) return parsed
    } catch {
      // fall through to plain text
    }
  }

  return plainTextToBlocks(trimmed)
}

function plainTextToBlocks(text: string): ContentBlock[] {
  const paragraphs = text.split(/\n{2,}/)
  return paragraphs
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => ({ type: "paragraph" as const, text: p }))
}
