"use client"

import * as React from "react"
import { ArticleIcon } from "@phosphor-icons/react"

import type { ArticleItem } from "@/app/_data/content"
import { ArticleCard } from "@/components/article-card"
import { Pill, PillGroup } from "@/components/pill-tabs"

/** Category tab filter and the article cards it narrows down. */
export function ArticleExplorer({
  categories,
  articles,
}: {
  categories: string[]
  articles: ArticleItem[]
}) {
  // `null` = every category.
  const [category, setCategory] = React.useState<string | null>(null)

  const list = category
    ? articles.filter((article) => article.category === category)
    : articles

  const filters: {
    value: string | null
    label: string
    count: number
  }[] = [
    { value: null, label: "Semua", count: articles.length },
    ...categories.map((name) => ({
      value: name,
      label: name,
      count: articles.filter((article) => article.category === name).length,
    })),
  ]

  return (
    <div className="flex flex-col gap-6">
      <PillGroup label="Filter kategori artikel">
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

      <p aria-live="polite" className="text-sm text-muted-foreground">
        Menampilkan{" "}
        <span className="font-semibold text-foreground">{list.length}</span>{" "}
        dari {articles.length} artikel
        {category ? ` di kategori ${category}` : ""}
      </p>

      {list.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((article) => (
            <li key={article.id ?? `${article.authorName}-${article.title}`}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="glass mx-auto flex w-full flex-col items-center gap-5 rounded-xl px-6 py-14 text-center sm:py-16">
          <span
            aria-hidden="true"
            className="inline-flex size-14 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary"
          >
            <ArticleIcon weight="duotone" className="size-7" />
          </span>

          <div className="flex max-w-md flex-col gap-1.5">
            <h2 className="text-lg font-bold text-foreground">
              {category
                ? `Belum ada artikel di kategori ${category}`
                : "Belum ada artikel yang terbit"}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {category
                ? "Coba pilih kategori lain atau tampilkan semua artikel yang sudah tersedia."
                : "Member PasuruanDev sedang menyiapkan tulisan menarik. Punya catatan atau artikel yang ingin dibagikan?"}
            </p>
          </div>

          {category && (
            <button
              type="button"
              onClick={() => setCategory(null)}
              className="chip inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring"
            >
              Tampilkan semua artikel
            </button>
          )}
        </div>
      )}
    </div>
  )
}
