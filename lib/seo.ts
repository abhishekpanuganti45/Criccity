import { SITE_URL, SITE_NAME } from "@/lib/constants"

export interface BreadcrumbEntry {
  name: string
  href?: string
}

export function breadcrumbJsonLd(items: BreadcrumbEntry[]) {
  const filtered = items.filter((item, i) => i === items.length - 1 || item.href)
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: filtered.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.href ? { item: `${SITE_URL}${item.href}` } : {}),
    })),
  }
}

export interface ArticleJsonLdInput {
  title: string
  description?: string
  slug: string
  date: string
  updatedDate?: string
  author?: string
  coverImage?: string
}

export function articleJsonLd(input: ArticleJsonLdInput) {
  const url = `${SITE_URL}/blog/${input.slug}`
  const imageUrl = input.coverImage
    ? input.coverImage.startsWith("http")
      ? input.coverImage
      : `${SITE_URL}${input.coverImage}`
    : undefined

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    ...(input.description && { description: input.description }),
    url,
    datePublished: input.date,
    ...(input.updatedDate && { dateModified: input.updatedDate }),
    ...(imageUrl && { image: imageUrl }),
    author: {
      "@type": "Person",
      name: input.author ?? "CricCity",
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  }
}
