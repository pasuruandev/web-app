"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRightIcon } from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { CommunityCard } from "./community-card"
import type { ArticleItem } from "@/app/_data/content"
import { ButtonPrimary } from "./primitives"

/** "Raka Pratama" -> "RP". Falls back to "?" for an empty name. */
function getInitials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
  return letters.toUpperCase() || "?"
}

/**
 * Member avatar photo when stored in the database, falling back to flat
 * primary initials when missing or failed to load.
 */
function AuthorAvatar({
  name,
  image,
  className,
}: {
  name: string
  image?: string | null
  className?: string
}) {
  const [failed, setFailed] = React.useState(false)

  React.useEffect(() => {
    setFailed(false)
  }, [image])

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-bold text-primary-foreground",
        className
      )}
    >
      {image && !failed ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="72px"
          onError={() => setFailed(true)}
          className="object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  )
}

/** "https://www.medium.com/pasuruandev" -> "medium.com" */
function displayHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export function ArticleCard({ article }: { article: ArticleItem }) {
  return (
    <CommunityCard
      title={article.title}
      summary={article.summary}
      label={article.category}
      detail={
        <div className="flex items-center gap-3">
          <AuthorAvatar
            name={article.authorName}
            image={article.authorImage}
            className="size-9 text-xs"
          />
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Ditulis oleh</p>
            {article.authorUsername ? (
              <Link
                href={`/profile/${article.authorUsername}`}
                className="inline-flex max-w-full items-center gap-1 truncate rounded-sm text-sm font-semibold text-foreground underline-offset-4 transition-colors outline-none hover:text-[var(--brand-green-ink)] hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="truncate">{article.authorName}</span>
              </Link>
            ) : (
              <p className="truncate text-sm font-semibold text-foreground">
                {article.authorName}
              </p>
            )}
          </div>
        </div>
      }
      detailFooter={
        <dl className="border-t border-[var(--glass-hairline)] pt-4 text-sm">
          <dt className="text-xs text-muted-foreground">
            Selengkapnya baca di
          </dt>
          <dd className="truncate font-semibold">
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-sm text-[var(--brand-green-ink)] underline underline-offset-4 transition-colors outline-none hover:text-[var(--brand-orange-ink)] focus-visible:ring-2 focus-visible:ring-ring"
            >
              {displayHost(article.url)}
              <ArrowUpRightIcon
                weight="bold"
                aria-hidden="true"
                className="size-3.5 shrink-0"
              />
              <span className="sr-only"> (buka di tab baru)</span>
            </a>
          </dd>
        </dl>
      }
      linkAction={
        <ButtonPrimary
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Baca Artikel
          <ArrowUpRightIcon weight="bold" className="size-4" />
          <span className="sr-only"> (buka di tab baru)</span>
        </ButtonPrimary>
      }
    >
      <div className="flex items-center justify-between gap-3">
        <span className="chip w-fit rounded-full px-2.5 py-1 text-xs font-semibold text-foreground/75">
          {article.category}
        </span>
        <div className="flex min-w-0 items-center gap-2">
          <AuthorAvatar
            name={article.authorName}
            image={article.authorImage}
            className="size-6 text-[10px]"
          />
          <span className="truncate text-xs font-semibold text-foreground/80">
            {article.authorName}
          </span>
        </div>
      </div>
    </CommunityCard>
  )
}
