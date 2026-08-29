import { notFound } from "next/navigation"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Divider } from "@/components/ui/divider"
import { TeamProfileHeader } from "@/components/cricket/team-profile-header"
import { getTeamBySlug } from "@/lib/supabase/team-queries"

export default async function TeamProfileLayout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>
  children: React.ReactNode
}) {
  const { slug } = await params
  const team = await getTeamBySlug(slug)
  if (!team) notFound()

  const basePath = `/teams/${team.slug}`

  return (
    <PageWrapper>
      <TeamProfileHeader
        teamName={team.name}
        teamShortName={team.short_name}
        teamLogoUrl={team.logo_url}
        basePath={basePath}
      />
      {children}
      <Divider />
      <Footer />
    </PageWrapper>
  )
}
