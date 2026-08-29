import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function HeadToHeadLoading() {
  return (
    <>
      <Section className="py-4 md:py-6">
        <Container>
          <Skeleton className="h-4 w-48" />
          <Skeleton className="mt-4 h-5 w-32" />
          <Skeleton className="mt-4 h-8 w-80" />
          <Skeleton className="mt-2 h-5 w-56" />
        </Container>
      </Section>

      <Section className="py-4 md:py-6">
        <Container>
          <div className="flex items-center justify-center gap-8 py-6">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-16 rounded-full sm:size-20" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="size-12 rounded-full sm:size-14" />
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-16 rounded-full sm:size-20" />
              <Skeleton className="h-5 w-16" />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-64 w-full rounded-xl" />
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-36" />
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
