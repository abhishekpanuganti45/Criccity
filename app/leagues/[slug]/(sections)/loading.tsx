import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <Section>
      <Container>
        <Skeleton className="h-4 w-24 mb-1" />
        <Skeleton className="h-7 w-48 mb-5" />
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-4 flex-1 max-w-[200px]" />
                <Skeleton className="ml-auto h-5 w-12" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  )
}
