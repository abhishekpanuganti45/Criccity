"use client"

import { useState, useMemo } from "react"
import { MapPin, X } from "lucide-react"
import { VenueCard } from "@/components/cricket/venue-card"
import { EmptyState } from "@/components/ui/empty-state"
import { getCountryFlag, getCountryDisplayName } from "@/lib/country-flags"
import type { VenueWithHomeTeams } from "./page"

function CountrySectionHeader({ country }: { country: string }) {
  const flag = getCountryFlag(country)
  const displayName = getCountryDisplayName(country)
  return (
    <div className="flex items-center gap-3">
      {flag && (
        <span className="text-3xl leading-none sm:text-4xl" aria-hidden="true">{flag}</span>
      )}
      <h2 className="text-h3 font-bold tracking-tight text-text-primary sm:text-h2">
        {displayName}
      </h2>
    </div>
  )
}

export function VenuesGrid({
  venues,
  countries,
}: {
  venues: VenueWithHomeTeams[]
  countries: string[]
}) {
  const [country, setCountry] = useState("")

  const filtered = useMemo(() => {
    return venues.filter((v) => {
      if (country && v.country !== country) return false
      return true
    })
  }, [venues, country])

  const grouped = useMemo(() => {
    const groups = new Map<string, VenueWithHomeTeams[]>()
    for (const venue of filtered) {
      const key = venue.country ?? "Other"
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key)!.push(venue)
    }
    const sorted = Array.from(groups.entries()).sort(([a], [b]) => {
      if (a === "Other") return 1
      if (b === "Other") return -1
      return a.localeCompare(b)
    })
    return sorted
  }, [filtered])

  const hasFilters = Boolean(country)

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {countries.length > 1 && (
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-body-sm text-text-primary"
          >
            <option value="">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        )}

        {hasFilters && (
          <button
            onClick={() => setCountry("")}
            className="flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2.5 text-body-sm text-text-muted transition-colors hover:bg-surface-hover hover:text-text-primary"
          >
            <X className="size-3.5" />
            Clear
          </button>
        )}
      </div>

      <p className="mt-3 text-caption text-text-muted">
        {filtered.length} venue{filtered.length !== 1 ? "s" : ""}
        {hasFilters ? " found" : ""}
      </p>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={<MapPin />}
          title={hasFilters ? "No venues found" : "No venues available"}
          description={hasFilters ? "No venues match the selected country filter." : "Venues will appear here once they're added."}
          primaryAction={
            hasFilters && (
              <button
                onClick={() => setCountry("")}
                className="text-body-sm font-medium text-brand transition-colors hover:text-brand-hover"
              >
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <div className="mt-6 space-y-10">
          {grouped.map(([countryKey, countryVenues], groupIdx) => (
            <section key={countryKey}>
              <CountrySectionHeader country={countryKey} />
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {countryVenues.map((venue, idx) => (
                  <VenueCard
                    key={venue.id}
                    name={venue.name}
                    city={venue.city ?? ""}
                    country={venue.country ?? undefined}
                    capacity={venue.capacity ?? undefined}
                    imageUrl={venue.image_url ?? undefined}
                    href={`/venues/${venue.slug}`}
                    priority={groupIdx === 0 && idx < 3}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
