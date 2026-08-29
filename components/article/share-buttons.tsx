"use client"

import { useState, useCallback, useRef } from "react"
import { Share2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ShareButtons({
  url,
  title,
}: {
  url: string
  title?: string
}) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null)

  const showCopied = useCallback(() => {
    setCopied(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setCopied(false), 2000)
  }, [])

  const copyToClipboard = useCallback(async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url)
        showCopied()
        return
      } catch {
        // clipboard API denied — use execCommand fallback
      }
    }

    const textarea = document.createElement("textarea")
    textarea.value = url
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.left = "-9999px"
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand("copy")
    document.body.removeChild(textarea)
    showCopied()
  }, [url, showCopied])

  const handleShare = useCallback(async () => {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({
          title: title ?? document.title,
          text: title ? `${title} — CricCity` : document.title,
          url,
        })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return
        }
        // non-abort error — fall through to clipboard
      }
    }

    await copyToClipboard()
  }, [url, title, copyToClipboard])

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        aria-label="Share article"
        leftIcon={
          copied ? (
            <Check className="size-4 text-green-600" />
          ) : (
            <Share2 className="size-4" />
          )
        }
        onClick={handleShare}
      >
        {copied ? "Link copied" : "Share"}
      </Button>
    </div>
  )
}
