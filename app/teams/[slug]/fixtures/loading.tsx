import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <Section className="py-6 md:py-10">
      <Container>
        <Skeleton className="h-7 w-52 mb-5" />
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border bg-surface p-4 space-y-3 md:p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-16" />
              </div>
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-4 w-28" />
              </div>
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
      </Container>
    </Section>
  )
}
