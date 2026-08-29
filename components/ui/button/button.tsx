import * as React from "react"
import { Loader2 } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "ghost"
  | "outline"

export type ButtonSize = "sm" | "md" | "lg"

export interface ButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  children?: React.ReactNode
}

/** Button variants — docs/COMPONENT_GUIDELINES.md § 6. Button */
const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-brand text-brand-text hover:bg-brand-hover active:bg-brand-active",
  secondary:
    "bg-surface text-text-primary border border-border hover:bg-surface-hover active:bg-surface-active",
  success: "bg-success text-brand-text hover:bg-success-text active:bg-success-text",
  danger: "bg-danger text-brand-text hover:bg-danger-text active:bg-danger-text",
  ghost: "bg-transparent text-text-secondary hover:bg-surface-hover active:bg-surface-active",
  outline:
    "bg-transparent text-text-primary border border-border hover:bg-surface-hover active:bg-surface-active",
}

/** Sizes — docs/COMPONENT_GUIDELINES.md § 6. Button (SM/MD/LG spec table) */
const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-8 min-w-16 gap-1.5 px-3 text-button-sm",
  md: "h-10 min-w-20 gap-2 px-4 text-button",
  lg: "h-12 min-w-24 gap-2 px-6 text-button-lg",
}

const iconSizeStyles: Record<ButtonSize, string> = {
  sm: "size-4",
  md: "size-4",
  lg: "size-5",
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      leftIcon,
      rightIcon,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading
    const iconSize = iconSizeStyles[size]

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md font-medium transition-colors duration-fast ease-default",
          "disabled:pointer-events-none disabled:opacity-40",
          focusRing,
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {loading ? (
          <Loader2 className={cn(iconSize, "animate-spin")} aria-hidden="true" />
        ) : (
          leftIcon && (
            <span className={cn(iconSize, "inline-flex shrink-0")} aria-hidden="true">
              {leftIcon}
            </span>
          )
        )}
        {children && <span className={cn(loading && "opacity-70")}>{children}</span>}
        {!loading && rightIcon && (
          <span className={cn(iconSize, "inline-flex shrink-0")} aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </button>
    )
  }
)

Button.displayName = "Button"
