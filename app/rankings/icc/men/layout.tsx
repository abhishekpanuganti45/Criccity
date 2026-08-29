import Navbar from "@/components/navbar"
import Footer from "@/components/footer"
import { PageWrapper } from "@/components/layout/page-wrapper"
import { Container } from "@/components/layout/container"
import { BackButton } from "@/components/ui/back-button"

export default function MensRankingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageWrapper>
      <Navbar />
      <Container>
        <div className="pb-8 pt-4">
          <div className="mb-3">
            <BackButton
              label="Back"
              fallbackHref="/"
              className="text-caption font-medium text-text-muted hover:text-text-primary"
            />
          </div>
          {children}
        </div>
      </Container>
      <Footer />
    </PageWrapper>
  )
}
