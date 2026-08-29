import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

function VenueCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  )
}

export default function Loading() {
  return (
    <Section>
      <Container>
        <div className="mb-8">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="mt-2 h-5 w-96 max-w-full" />
        </div>
        <Skeleton className="h-11 w-full rounded-lg" />
        <Skeleton className="mt-3 h-4 w-20" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <VenueCardSkeleton key={i} />
          ))}
        </div>
      </Container>
    </Section>
  )
}
