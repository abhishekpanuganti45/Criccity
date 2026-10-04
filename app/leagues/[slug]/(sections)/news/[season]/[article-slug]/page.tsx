import type { Metadata } from "next"
import { SITE_URL } from "@/lib/constants"
import { redirect } from "next/navigation"

export const revalidate = 1728000

export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; season: string; "article-slug": string }>
}): Promise<Metadata> {
  const { "article-slug": articleSlug } = await params
  return {
    alternates: { canonical: `${SITE_URL}/news/${articleSlug}` },
  }
}

export default async function LeagueArticleRedirect({
  params,
}: {
  params: Promise<{ slug: string; season: string; "article-slug": string }>
}) {
  const { "article-slug": articleSlug } = await params
  redirect(`/news/${articleSlug}`)
}
