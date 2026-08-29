import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

function StatSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 text-center space-y-2">
      <Skeleton className="mx-auto h-4 w-16" />
      <Skeleton className="mx-auto h-8 w-12" />
    </div>
  )
}

function MatchCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="ml-auto h-5 w-10" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="ml-auto h-5 w-10" />
      </div>
      <Skeleton className="h-3 w-40" />
    </div>
  )
}

export default function Loading() {
  return (
    <>
      <Section>
        <Container>
          <Skeleton className="h-4 w-32 mb-1" />
          <Skeleton className="h-7 w-56" />
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <StatSkeleton key={i} />
            ))}
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-40 mb-4" />
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <MatchCardSkeleton key={i} />
            ))}
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-36 mb-4" />
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0">
                <Skeleton className="h-4 w-6" />
                <Skeleton className="size-6 rounded-full" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="ml-auto h-4 w-8" />
                <Skeleton className="h-4 w-8" />
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
