"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, ArrowUpRightIcon, XIcon } from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import type { ArticleItem } from "@/app/_data/content"
import { ButtonGlass, ButtonPrimary } from "./primitives"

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

/**
 * Detail modal for one article, showing the author, summary, and external link
 * to read the full article.
 */
function ArticleDetailDialog({
  article,
  dialogRef,
  onClose,
}: {
  article: ArticleItem
  dialogRef: React.RefObject<HTMLDialogElement | null>
  onClose: () => void
}) {
  const uid = React.useId()
  const titleId = `${uid}-title`
  const summaryId = `${uid}-summary`
  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={summaryId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) close()
      }}
      className="m-0 size-full max-h-none max-w-none items-center justify-center overscroll-contain bg-transparent p-4 text-foreground backdrop:bg-[rgb(7_19_12/0.6)] backdrop:backdrop-blur-sm open:flex"
    >
      <div className="glass-strong max-h-full w-full max-w-lg overflow-y-auto rounded-lg bg-card transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none starting:scale-95 starting:opacity-0">
        <header className="flex items-start gap-4 border-b border-border bg-foreground/5 px-5 py-5 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-wider text-[var(--brand-orange-ink)] uppercase">
              {article.category}
            </p>
            <h2
              id={titleId}
              className="mt-1 text-xl leading-tight font-extrabold break-words"
            >
              {article.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Tutup detail"
            className="chip inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon weight="bold" aria-hidden="true" className="size-5" />
          </button>
        </header>

        <div className="flex flex-col gap-5 px-5 py-6 sm:px-6">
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

          <p
            id={summaryId}
            className="text-sm leading-relaxed text-foreground/85"
          >
            {article.summary}
          </p>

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
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-[var(--glass-hairline)] px-5 py-5 sm:flex-row sm:justify-end sm:px-6">
          <ButtonGlass type="button" onClick={close}>
            Tutup
          </ButtonGlass>
          <ButtonPrimary
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Baca Artikel
            <ArrowUpRightIcon weight="bold" className="size-4" />
            <span className="sr-only"> (buka di tab baru)</span>
          </ButtonPrimary>
        </footer>
      </div>
    </dialog>
  )
}

/**
 * One community article card. Clicking the card opens a detail modal before
 * navigating to the external article link.
 */
export function ArticleCard({ article }: { article: ArticleItem }) {
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  return (
    <>
      <article className="glass group relative flex h-full flex-col gap-4 rounded-lg p-6 transition-transform duration-200 hover:-translate-y-1 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ring">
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

        <div className="flex flex-col gap-2">
          <h2 className="text-lg leading-snug font-bold transition-colors group-hover:text-primary">
            {article.title}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {article.summary}
          </p>
        </div>

        <div className="mt-auto border-t border-[var(--glass-hairline)] pt-4">
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="dialog"
            onClick={() => dialogRef.current?.showModal()}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-green-ink)] transition-colors outline-none group-hover:text-[var(--brand-orange-ink)] after:absolute after:inset-0 after:rounded-lg after:content-['']"
          >
            Lihat Detail
            <span className="sr-only"> {article.title}</span>
            <ArrowRightIcon
              weight="bold"
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </button>
        </div>
      </article>

      <ArticleDetailDialog
        article={article}
        dialogRef={dialogRef}
        onClose={() => triggerRef.current?.focus()}
      />
    </>
  )
}
