import { SITE_URL, SITE_NAME, SOCIAL_URLS } from "@/lib/constants"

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

export function faqJsonLd(questions: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  }
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    sameAs: [
      SOCIAL_URLS.twitter,
      SOCIAL_URLS.instagram,
      SOCIAL_URLS.facebook,
      SOCIAL_URLS.youtube,
      SOCIAL_URLS.reddit,
    ],
  }
}
