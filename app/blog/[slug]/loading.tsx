import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <article className="flex-1 py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Skeleton className="h-4 w-20 rounded-full" />
        <Skeleton className="mt-4 h-10 w-full" />
        <Skeleton className="mt-2 h-10 w-3/4" />
        <Skeleton className="mt-4 h-4 w-48" />
        <Skeleton className="mt-8 aspect-video w-full rounded-xl" />
        <div className="mt-8 space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="mt-6 h-7 w-64" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    </article>
  )
}
