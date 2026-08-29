import { cn } from "@/lib/utils"

/**
 * Content Containment per docs/CRICCITY_DESIGN_BIBLE.md § 2. Layout Architecture:
 * <640px: 100% / 16px · 640–1023px: 100% / 24px · 1024–1279px: 1024px / 32px
 * 1280–1535px: 1280px / 40px · ≥1536px: 1440px / 40px
 */
export function Container({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-full px-4 sm:px-6 lg:max-w-[1024px] lg:px-8 xl:max-w-[1280px] xl:px-10 2xl:max-w-[1440px]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
