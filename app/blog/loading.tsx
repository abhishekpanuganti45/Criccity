import { Container } from "@/components/layout/container"
import { Section } from "@/components/layout/section"
import { Skeleton } from "@/components/ui/skeleton"

function BlogCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-3 w-16 rounded-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  )
}

export default function Loading() {
  return (
    <>
      <div className="dark bg-surface py-16 text-center">
        <Skeleton className="mx-auto h-10 w-80 max-w-[80%] !bg-border-strong" />
        <Skeleton className="mx-auto mt-3 h-5 w-64 max-w-[70%] !bg-border-strong" />
      </div>
      <Section className="flex-1 py-10">
        <Container className="max-w-5xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <BlogCardSkeleton key={i} />
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
