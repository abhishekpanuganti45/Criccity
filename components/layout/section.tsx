import { cn } from "@/lib/utils"

/**
 * Section spacing per docs/CRICCITY_DESIGN_BIBLE.md § 2. Layout Architecture:
 * Major sections: 48px mobile, 64px desktop (space-12 / space-16).
 */
export function Section({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section className={cn("py-12 md:py-16", className)} {...props}>
      {children}
    </section>
  )
}
