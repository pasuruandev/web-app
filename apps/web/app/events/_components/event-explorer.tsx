"use client"

import * as React from "react"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import {
  eventCategories,
  type EventCategory,
  type EventItem,
} from "@/app/_data/content"
import { EventCard, EventEmptyState } from "@/components/event-tabs"
import { Pill, PillGroup } from "@/components/pill-tabs"

type StatusFilter = "all" | EventItem["status"]

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Past Events" },
]

function matchesQuery(event: EventItem, query: string) {
  if (!query) return true
  return [event.title, event.description, event.category, event.location].some(
    (text) => text.toLowerCase().includes(query)
  )
}

/** Soonest first for upcoming events, newest first for past ones. */
function byDate(a: EventItem, b: EventItem) {
  if (a.status !== b.status) return a.status === "upcoming" ? -1 : 1
  return a.status === "upcoming"
    ? a.date.localeCompare(b.date)
    : b.date.localeCompare(a.date)
}

/** Search box, status and category filters, and the event cards they narrow down. */
export function EventExplorer({ events }: { events: EventItem[] }) {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<StatusFilter>("all")
  // `null` = every category.
  const [category, setCategory] = React.useState<EventCategory | null>(null)

  const normalizedQuery = query.trim().toLowerCase()
  const searched = events.filter((event) =>
    matchesQuery(event, normalizedQuery)
  )

  // Each group of buttons counts what it would show given the other filters.
  const byStatus = (event: EventItem) =>
    status === "all" || event.status === status
  const byCategory = (event: EventItem) =>
    !category || event.category === category

  const list = searched.filter(byStatus).filter(byCategory).sort(byDate)

  const statusCounts = (value: StatusFilter) =>
    searched
      .filter(byCategory)
      .filter((event) => value === "all" || event.status === value).length
  const categoryCounts = (value: EventCategory | null) =>
    searched
      .filter(byStatus)
      .filter((event) => !value || event.category === value).length

  const resetFilters = () => {
    setQuery("")
    setStatus("all")
    setCategory(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="relative max-w-md">
          <label htmlFor="cari-event" className="sr-only">
            Cari event
          </label>
          <MagnifyingGlassIcon
            weight="bold"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="cari-event"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari judul, topik, atau lokasi…"
            autoComplete="off"
            className="glass h-11 w-full rounded-full pr-4 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <PillGroup label="Filter status event">
          {statusFilters.map((filter) => (
            <Pill
              key={filter.value}
              aria-pressed={status === filter.value}
              active={status === filter.value}
              count={statusCounts(filter.value)}
              onClick={() => setStatus(filter.value)}
            >
              {filter.label}
            </Pill>
          ))}
        </PillGroup>

        <PillGroup label="Filter kategori event">
          {[null, ...eventCategories.map((c) => c.name)].map((value) => (
            <Pill
              key={value ?? "all"}
              aria-pressed={category === value}
              active={category === value}
              count={categoryCounts(value)}
              onClick={() => setCategory(value)}
            >
              {value ?? "Semua Kategori"}
            </Pill>
          ))}
        </PillGroup>
      </div>

      {/* Visible result count, also announced after each search or filter */}
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Menampilkan{" "}
        <span className="font-semibold text-foreground">{list.length}</span>{" "}
        dari {events.length} event
        {status === "upcoming" ? " upcoming" : ""}
        {status === "completed" ? " yang sudah berlalu" : ""}
        {category ? ` di kategori ${category}` : ""}
        {normalizedQuery ? ` untuk “${query.trim()}”` : ""}
      </p>

      {list.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((event) => (
            // `grid` stretches the card to the row height.
            <li key={event.slug} className="grid">
              <EventCard event={event} />
            </li>
          ))}
        </ul>
      ) : events.length === 0 ? (
        <EventEmptyState />
      ) : (
        <div className="glass flex flex-col items-center gap-4 rounded-lg p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Belum ada event yang cocok. Coba kata kunci lain atau pilih filter
            berbeda.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="chip inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring"
          >
            Reset pencarian
          </button>
        </div>
      )}
    </div>
  )
}
