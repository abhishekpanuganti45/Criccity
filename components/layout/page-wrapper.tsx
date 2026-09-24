import { cn } from "@/lib/utils"

/**
 * Root structural wrapper for a page's <main> content. Establishes the
 * full-height flex column and applies base surface/text tokens; does not
 * render Navbar/Footer, which pages compose themselves.
 */
export function PageWrapper({
  className,
  children,
  ...props
}: React.ComponentProps<"main">) {
  return (
    <main
      id="main-content"
      className={cn(
        "flex min-h-screen flex-col bg-background text-text-primary pb-16 lg:pb-0",
        className
      )}
      {...props}
    >
      {children}
    </main>
  )
}
