import * as React from "react"
import { cn, focusRing } from "@/lib/utils"

export type InputSize = "sm" | "md" | "lg"

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  label?: string
  helperText?: string
  errorText?: string
  size?: InputSize
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  wrapperClassName?: string
}

/** Sizes — docs/COMPONENT_GUIDELINES.md § 6. Input */
const sizeStyles: Record<InputSize, string> = {
  sm: "h-8 text-body-sm",
  md: "h-10 text-body",
  lg: "h-12 text-body-lg",
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      wrapperClassName,
      label,
      helperText,
      errorText,
      size = "md",
      prefix,
      suffix,
      id,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId()
    const inputId = id ?? generatedId
    const helperId = `${inputId}-helper`
    const errorId = `${inputId}-error`
    const hasError = Boolean(errorText)

    return (
      <div className={cn("flex w-full flex-col gap-1.5", wrapperClassName)}>
        {label && (
          <label htmlFor={inputId} className="text-label font-medium text-text-secondary">
            {label}
            {required && (
              <span className="text-danger-text" aria-hidden="true">
                {" "}
                *
              </span>
            )}
          </label>
        )}
        <div className="relative flex items-center">
          {prefix && (
            <span
              className="pointer-events-none absolute left-3 flex size-4 items-center justify-center text-text-muted"
              aria-hidden="true"
            >
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            required={required}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? errorId : helperText ? helperId : undefined}
            className={cn(
              "w-full rounded-md border bg-surface text-text-primary transition-colors duration-fast ease-default placeholder:text-text-muted",
              "disabled:cursor-not-allowed disabled:bg-background-secondary disabled:opacity-40",
              hasError
                ? "border-danger focus:border-danger"
                : "border-border focus:border-border-brand",
              focusRing,
              sizeStyles[size],
              prefix ? "pl-8" : "pl-3",
              suffix ? "pr-8" : "pr-3",
              className
            )}
            {...props}
          />
          {suffix && (
            <span
              className="absolute right-3 flex size-4 items-center justify-center text-text-muted"
              aria-hidden="true"
            >
              {suffix}
            </span>
          )}
        </div>
        {hasError ? (
          <p id={errorId} className="text-caption text-danger-text">
            {errorText}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-caption text-text-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    )
  }
)

Input.displayName = "Input"
