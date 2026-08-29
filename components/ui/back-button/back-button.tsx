"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"

export interface BackButtonProps {
  label?: string
  fallbackHref?: string
  className?: string
}

export function BackButton({
  label,
  fallbackHref = "/",
  className,
}: BackButtonProps) {
  const router = useRouter()

  return (
    <button
      type="button"
      aria-label={label ?? "Go back"}
      onClick={() => {
        if (window.history.length > 1) {
          router.back()
        } else {
          router.push(fallbackHref)
        }
      }}
      className={cn(
        "flex items-center gap-0.5 text-body-sm font-medium text-text-secondary transition-colors duration-fast hover:text-text-primary active:scale-[0.97]",
        className
      )}
    >
      <ArrowLeft className="size-4" />
      {label && <span>{label}</span>}
    </button>
  )
}
