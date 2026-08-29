"use client"

import { useState } from "react"
import { Mail, MessageSquare, Send } from "lucide-react"
import { cn, focusRing } from "@/lib/utils"
import { CONTACT_EMAIL } from "@/lib/constants"

export function ContactForm() {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const subject = encodeURIComponent("Contact from CricCity")
    const body = encodeURIComponent(`From: ${email}\n\n${message}`)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-surface p-5 sm:p-6 mb-12"
    >
      <div className="mb-5">
        <label htmlFor="contact-email" className="flex items-center gap-2 text-body-sm font-semibold text-text-primary mb-2">
          <Mail className="size-4 text-brand" />
          Email address
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={cn(
            "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-body text-text-primary placeholder:text-text-muted outline-none transition-colors duration-fast",
            "focus:border-brand focus:ring-1 focus:ring-brand",
            focusRing
          )}
        />
      </div>

      <div className="mb-6">
        <label htmlFor="contact-message" className="flex items-center gap-2 text-body-sm font-semibold text-text-primary mb-2">
          <MessageSquare className="size-4 text-brand" />
          Message
        </label>
        <textarea
          id="contact-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message here..."
          className={cn(
            "w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-body text-text-primary placeholder:text-text-muted outline-none transition-colors duration-fast",
            "focus:border-brand focus:ring-1 focus:ring-brand",
            focusRing
          )}
        />
      </div>

      <button
        type="submit"
        className={cn(
          "flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-button font-semibold text-brand-text transition-colors duration-fast hover:bg-brand-hover",
          focusRing
        )}
      >
        <Send className="size-4" />
        Submit
      </button>
    </form>
  )
}
