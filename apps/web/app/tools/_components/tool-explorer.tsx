"use client"

import * as React from "react"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import {
  openSourceTools,
  toolCategories,
  type OpenSourceTool,
  type ToolCategory,
} from "@/app/_data/content"
import { Pill, PillGroup } from "@/components/pill-tabs"
import { ToolCard } from "@/components/tool-card"

function matchesQuery(tool: OpenSourceTool, query: string) {
  if (!query) return true
  return [tool.name, tool.description, tool.category].some((text) =>
    text.toLowerCase().includes(query)
  )
}

/** Search box, category filter and the tool cards they narrow down. */
export function ToolExplorer() {
  const [query, setQuery] = React.useState("")
  // `null` = every category.
  const [category, setCategory] = React.useState<ToolCategory | null>(null)

  const normalizedQuery = query.trim().toLowerCase()
  const searched = openSourceTools.filter((tool) =>
    matchesQuery(tool, normalizedQuery)
  )
  const list = category
    ? searched.filter((tool) => tool.category === category)
    : searched

  // Counts follow the search, so each button says what it would show.
  const filters: {
    value: ToolCategory | null
    label: string
    count: number
  }[] = [
    { value: null, label: "Semua", count: searched.length },
    ...toolCategories.map((name) => ({
      value: name,
      label: name,
      count: searched.filter((tool) => tool.category === name).length,
    })),
  ]

  const resetFilters = () => {
    setQuery("")
    setCategory(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <div className="relative max-w-md">
          <label htmlFor="cari-tools" className="sr-only">
            Cari tools
          </label>
          <MagnifyingGlassIcon
            weight="bold"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="cari-tools"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau fungsi tools…"
            autoComplete="off"
            className="glass h-11 w-full rounded-full pr-4 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        <PillGroup label="Filter kategori tools">
          {filters.map((filter) => (
            <Pill
              key={filter.label}
              aria-pressed={category === filter.value}
              active={category === filter.value}
              count={filter.count}
              onClick={() => setCategory(filter.value)}
            >
              {filter.label}
            </Pill>
          ))}
        </PillGroup>
      </div>

      {/* Visible result count, also announced after each search or filter */}
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Menampilkan{" "}
        <span className="font-semibold text-foreground">{list.length}</span>{" "}
        dari {openSourceTools.length} tools
        {category ? ` di kategori ${category}` : ""}
        {normalizedQuery ? ` untuk “${query.trim()}”` : ""}
      </p>

      {list.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((tool) => (
            <li key={tool.name}>
              <ToolCard tool={tool} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="glass flex flex-col items-center gap-4 rounded-lg p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Belum ada tools yang cocok. Coba kata kunci lain atau pilih kategori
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
