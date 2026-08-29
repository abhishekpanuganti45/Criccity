import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <Section className="py-6 md:py-10">
      <Container>
        <Skeleton className="h-7 w-36 mb-5" />
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, s) => (
            <div key={s}>
              <Skeleton className="h-5 w-32 mb-3" />
              <div className="overflow-hidden rounded-xl border border-border bg-surface">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-0">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="ml-auto h-4 w-16" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  )
}
