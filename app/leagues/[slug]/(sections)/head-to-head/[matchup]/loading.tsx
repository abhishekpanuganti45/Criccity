import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function H2HMatchupLoading() {
  return (
    <>
      <Section>
        <Container>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-3 h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-56" />
        </Container>
      </Section>

      <Section className="py-0 md:py-0">
        <Container>
          <div className="flex items-center justify-center gap-8 py-6">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-16 rounded-full sm:size-20" />
              <Skeleton className="h-5 w-12" />
            </div>
            <Skeleton className="size-12 rounded-full sm:size-14" />
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-16 rounded-full sm:size-20" />
              <Skeleton className="h-5 w-12" />
            </div>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-72 w-full rounded-xl" />
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-7 w-28" />
          <Skeleton className="mt-4 h-48 w-full rounded-xl" />
        </Container>
      </Section>

      <Section>
        <Container>
          <Skeleton className="h-7 w-32" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
