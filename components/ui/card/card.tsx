import * as React from "react"
import { cn } from "@/lib/utils"

export type CardVariant = "default" | "flat" | "elevated" | "interactive" | "outlined" | "ghost" | "rich"

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
}

/** Card variants — CricCity "Floodlit" rich visual language */
const variantStyles: Record<CardVariant, string> = {
  default: "rounded-xl bg-surface border border-border shadow-soft",
  flat: "rounded-xl bg-surface border border-border",
  elevated: "rounded-2xl bg-surface border border-border shadow-lift",
  interactive:
    "rounded-2xl bg-surface border border-border shadow-soft transition-all duration-moderate ease-default hover:-translate-y-[3px] hover:shadow-lift hover:border-border-strong cursor-pointer active:translate-y-0",
  outlined: "rounded-xl bg-surface border border-border-strong",
  ghost: "rounded-xl bg-transparent",
  rich: "card-rich",
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "p-4 md:p-5",
          variantStyles[variant],
          className
        )}
        {...props}
      />
    )
  }
)
Card.displayName = "Card"

export const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col gap-1.5", className)} {...props} />
  )
)
CardHeader.displayName = "CardHeader"

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("text-h3 font-semibold text-text-primary", className)}
      {...props}
    />
  )
)
CardTitle.displayName = "CardTitle"

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-body-sm text-text-secondary", className)} {...props} />
))
CardDescription.displayName = "CardDescription"

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mt-4", className)} {...props} />
  )
)
CardContent.displayName = "CardContent"

export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("mt-4 flex items-center gap-3 border-t border-border-subtle pt-4", className)}
      {...props}
    />
  )
)
CardFooter.displayName = "CardFooter"
