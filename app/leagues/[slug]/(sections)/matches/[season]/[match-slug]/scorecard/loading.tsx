import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function ScorecardLoading() {
  return (
    <Section>
      <Container>
        <Skeleton className="mb-4 h-5 w-32" />
        <div className="rounded-xl border border-border bg-surface p-4 md:p-5">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-12 rounded-full" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="mt-4 flex items-center justify-center gap-8 py-4">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-md" />
              <Skeleton className="h-4 w-10" />
              <Skeleton className="h-7 w-16" />
            </div>
            <Skeleton className="h-4 w-6" />
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-md" />
              <Skeleton className="h-4 w-10" />
              <Skeleton className="h-7 w-16" />
            </div>
          </div>
          <Skeleton className="h-8 w-full rounded-md" />
        </div>

        <div className="mt-6 rounded-xl border border-border bg-surface p-4 md:p-5">
          <div className="flex gap-2">
            <Skeleton className="h-9 w-32 rounded-md" />
            <Skeleton className="h-9 w-32 rounded-md" />
          </div>
          <div className="mt-4 space-y-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
          <div className="mt-6 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
