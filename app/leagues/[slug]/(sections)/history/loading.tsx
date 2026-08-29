import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function HistoryLoading() {
  return (
    <>
      <Section>
        <Container>
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-2 h-8 w-48" />
          <Skeleton className="mt-3 h-4 w-72" />
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-8 w-40" />
          <div className="mt-5 space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-8 w-40" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-8 w-40" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full rounded-xl" />
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
