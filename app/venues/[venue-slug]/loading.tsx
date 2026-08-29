import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <>
      <Section>
        <Container>
          <div className="overflow-hidden rounded-xl border border-border">
            <Skeleton className="aspect-[21/9] w-full rounded-none" />
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-44 mb-4" />
          <div className="rounded-xl border border-border bg-surface p-5 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface p-4 text-center space-y-2">
                <Skeleton className="mx-auto h-4 w-16" />
                <Skeleton className="mx-auto h-8 w-12" />
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="py-6 md:py-8">
        <Container>
          <Skeleton className="h-6 w-40 mb-4" />
          <div className="grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface p-4 space-y-3">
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
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
