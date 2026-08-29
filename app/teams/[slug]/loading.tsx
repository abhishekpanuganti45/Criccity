import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

function InfoCardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex justify-between">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32" />
        </div>
      ))}
    </div>
  )
}

export default function Loading() {
  return (
    <>
      <Section>
        <Container>
          <div className="flex flex-col items-center text-center gap-4">
            <div className="grid grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="text-center space-y-1">
                  <Skeleton className="mx-auto h-8 w-12" />
                  <Skeleton className="mx-auto h-3 w-16" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-44 mb-4" />
          <div className="grid gap-5 md:grid-cols-2">
            <InfoCardSkeleton />
            <InfoCardSkeleton />
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-36 mb-4" />
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <Skeleton className="aspect-[21/9] w-full rounded-none" />
            <div className="p-4 space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-40 mb-4" />
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="ml-auto h-4 w-16" />
                <Skeleton className="h-4 w-12" />
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
