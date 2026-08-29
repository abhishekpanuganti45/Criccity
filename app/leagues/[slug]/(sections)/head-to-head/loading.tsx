import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function H2HLoading() {
  return (
    <>
      <Section>
        <Container>
          <Skeleton className="h-3 w-12" />
          <Skeleton className="mt-2 h-8 w-40" />
          <Skeleton className="mt-3 h-4 w-80" />
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-7 w-36" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-7 w-40" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
