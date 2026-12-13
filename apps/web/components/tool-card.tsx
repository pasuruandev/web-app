"use client"

import * as React from "react"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  XIcon,
} from "@phosphor-icons/react"

import type { OpenSourceTool } from "@/app/_data/content"
import { ButtonGlass, ButtonPrimary } from "./primitives"

/** "https://www.postgresql.org" -> "postgresql.org" */
function displayHost(url: string) {
  return new URL(url).hostname.replace(/^www\./, "")
}

/**
 * Detail popup for one tool, with the links to its website and source code.
 * A native modal `<dialog>`: focus trapping, Escape and an inert page behind
 * it come from the browser. The dialog itself fills the screen, so a click
 * on its own box (outside the panel) is a click on the backdrop.
 */
function ToolDetailDialog({
  tool,
  dialogRef,
  onClose,
}: {
  tool: OpenSourceTool
  dialogRef: React.RefObject<HTMLDialogElement | null>
  onClose: () => void
}) {
  const uid = React.useId()
  const titleId = `${uid}-title`
  const descriptionId = `${uid}-description`
  const close = () => dialogRef.current?.close()

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) close()
      }}
      // `open:flex`, not `flex`: a plain `flex` would override the browser's
      // `display: none` and show the dialog while it is closed.
      className="m-0 size-full max-h-none max-w-none items-center justify-center overscroll-contain bg-transparent p-4 text-foreground backdrop:bg-[rgb(7_19_12/0.6)] backdrop:backdrop-blur-sm open:flex"
    >
      <div className="glass-strong max-h-full w-full max-w-lg overflow-y-auto rounded-lg bg-card transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none starting:scale-95 starting:opacity-0">
        <header className="flex items-start gap-4 border-b border-border bg-foreground/5 px-5 py-5 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-wider text-[var(--brand-orange-ink)] uppercase">
              {tool.category}
            </p>
            <h2
              id={titleId}
              className="mt-1 text-xl leading-tight font-extrabold break-words"
            >
              {tool.name}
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

        <div className="flex flex-col gap-6 px-5 py-6 sm:px-6">
          <p
            id={descriptionId}
            className="text-sm leading-relaxed text-foreground/85"
          >
            {tool.description}
          </p>

          <div>
            <h3 className="text-sm font-semibold">Cocok untuk</h3>
            <ul className="mt-3 flex flex-col gap-2.5">
              {tool.useCases.map((useCase) => (
                <li key={useCase} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[image:linear-gradient(135deg,var(--brand-green),var(--brand-orange))] text-white"
                  >
                    <CheckIcon weight="bold" className="size-3" />
                  </span>
                  <span className="text-sm text-foreground/90">{useCase}</span>
                </li>
              ))}
            </ul>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-t border-[var(--glass-hairline)] pt-5 text-sm">
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Lisensi</dt>
              <dd className="font-semibold break-words">
                {tool.license || "—"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Website</dt>
              <dd className="truncate font-semibold">
                {displayHost(tool.url)}
              </dd>
            </div>
          </dl>
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-[var(--glass-hairline)] px-5 py-5 sm:flex-row sm:justify-end sm:px-6">
          <ButtonGlass
            href={tool.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Source Code
            <ArrowUpRightIcon weight="bold" className="size-4" />
            <span className="sr-only"> (buka di tab baru)</span>
          </ButtonGlass>
          <ButtonPrimary
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Kunjungi Website
            <ArrowUpRightIcon weight="bold" className="size-4" />
            <span className="sr-only"> (buka di tab baru)</span>
          </ButtonPrimary>
        </footer>
      </div>
    </dialog>
  )
}

/**
 * One recommended open source tool. "Lihat Detail" (stretched over the whole
 * card) opens the detail popup, which holds the links to the tool's website
 * and source code. Used on the landing page section and the `/tools` page.
 */
export function ToolCard({ tool }: { tool: OpenSourceTool }) {
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  return (
    <>
      {/* The card's focus ring is drawn here while its stretched button has focus. */}
      <article className="glass group relative flex h-full flex-col gap-4 rounded-lg p-6 transition-transform duration-200 hover:-translate-y-1 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ring">
        <span className="chip w-fit rounded-full px-2.5 py-1 text-xs font-semibold text-foreground/75">
          {tool.category}
        </span>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-lg font-bold transition-colors group-hover:text-primary">
            {tool.name}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {tool.description}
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
            <span className="sr-only"> {tool.name}</span>
            <ArrowRightIcon
              weight="bold"
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </button>
        </div>
      </article>

      <ToolDetailDialog
        tool={tool}
        dialogRef={dialogRef}
        // Safari does not focus a button on click, so the browser's own
        // focus restore can miss it.
        onClose={() => triggerRef.current?.focus()}
      />
    </>
  )
}
