import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <Section className="py-6 md:py-10">
      <Container>
        <Skeleton className="h-7 w-40 mb-5" />
        <div className="flex flex-col items-center gap-6">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-16" />
          <div className="grid w-full max-w-md grid-cols-2 gap-y-5 gap-x-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-7 w-14" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
