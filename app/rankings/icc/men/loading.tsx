import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div>
      <Skeleton className="mb-4 h-3.5 w-40" />
      <Skeleton className="h-6 w-56" />
      <Skeleton className="mt-1 h-4 w-36" />

      <div className="mt-4 mb-5 space-y-3">
        <Skeleton className="h-10 w-full max-w-sm" />
        <div className="flex gap-1.5">
          <Skeleton className="h-6 w-12 rounded-full" />
          <Skeleton className="h-6 w-12 rounded-full" />
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border bg-background-secondary px-3 py-3">
          <Skeleton className="h-3 w-full max-w-xs" />
        </div>
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2 border-b border-border-subtle px-2 py-3.5 last:border-0 sm:px-3">
            <Skeleton className="h-4 w-6" />
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 flex-1 max-w-[120px]" />
            <Skeleton className="ml-auto h-4 w-10" />
            <Skeleton className="h-4 w-12" />
          </div>
        ))}
      </div>
    </div>
  )
}
