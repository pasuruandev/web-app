"use client"
import { useRef, useId, type ReactNode } from "react"
import { ArrowRightIcon, XIcon } from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"

export function CommunityCard({
  title,
  summary,
  label,
  children,
  detail,
  detailFooter,
  detailActions,
  linkAction,
  actions,
  showDetailLabel = true,
}: {
  title: string
  summary: string
  label: string
  children: ReactNode
  detail: ReactNode
  detailFooter?: ReactNode
  detailActions?: ReactNode
  linkAction?: ReactNode
  actions?: ReactNode
  showDetailLabel?: boolean
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const uid = useId()
  const titleId = uid + "-title"
  const summaryId = uid + "-summary"
  const close = () => dialogRef.current?.close()
  return (
    <>
      <article className="glass group relative flex h-full flex-col gap-4 rounded-lg p-6 transition-transform duration-200 hover:-translate-y-1 has-[button:focus-visible]:ring-2 has-[button:focus-visible]:ring-ring">
        {children}
        <div className="flex flex-col gap-2">
          <h2 className="text-lg leading-snug font-bold break-words transition-colors group-hover:text-primary">
            {title}
          </h2>
          <p className="line-clamp-3 text-sm leading-relaxed break-words text-muted-foreground">
            {summary}
          </p>
        </div>

        <div
          className={
            showDetailLabel
              ? "mt-auto border-t border-[var(--glass-hairline)] pt-4"
              : "contents"
          }
        >
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="dialog"
            aria-label={showDetailLabel ? undefined : `Buka detail ${title}`}
            onClick={() => dialogRef.current?.showModal()}
            className={
              showDetailLabel
                ? "inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-green-ink)] transition-colors outline-none group-hover:text-[var(--brand-orange-ink)] after:absolute after:inset-0 after:rounded-lg after:content-['']"
                : "absolute inset-0 cursor-pointer rounded-lg outline-none"
            }
          >
            {showDetailLabel && (
              <>
                Lihat Detail
                <span className="sr-only"> {title}</span>
                <ArrowRightIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </>
            )}
          </button>
        </div>
        {actions && (
          <div className="absolute top-3 right-3 z-10 flex gap-1.5">
            {actions}
          </div>
        )}
      </article>
      <dialog
        ref={dialogRef}
        onClose={() => triggerRef.current?.focus()}
        aria-labelledby={titleId}
        aria-describedby={summaryId}
        onClick={(event) => {
          if (event.target === dialogRef.current) close()
        }}
        className="m-0 size-full max-h-none max-w-none items-center justify-center overscroll-contain bg-transparent p-4 text-foreground backdrop:bg-[rgb(7_19_12/0.6)] backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-strong max-h-full w-full max-w-lg overflow-y-auto rounded-lg bg-card transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none starting:scale-95 starting:opacity-0">
          <header className="flex items-start gap-4 border-b border-border bg-foreground/5 px-5 py-5 sm:px-6">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold tracking-wider text-[var(--brand-orange-ink)] uppercase">
                {label}
              </p>
              <h2
                id={titleId}
                className="mt-1 text-xl leading-tight font-extrabold break-words"
              >
                {title}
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
            {detail}
            <p
              id={summaryId}
              className="text-sm leading-relaxed break-words whitespace-pre-line text-foreground/85"
            >
              {summary}
            </p>
            {detailFooter}
          </div>

          <footer
            className={cn(
              "flex gap-3 border-t border-[var(--glass-hairline)] px-5 py-5 sm:px-6",
              detailActions
                ? "flex-wrap items-center justify-end"
                : "flex-col-reverse sm:flex-row sm:justify-end"
            )}
          >
            {detailActions}
            <Button
              variant="outline"
              className="glass h-11 rounded-full px-5"
              onClick={close}
            >
              Tutup
            </Button>
            {linkAction}
          </footer>
        </div>
      </dialog>
    </>
  )
}
