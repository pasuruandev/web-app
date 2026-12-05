"use client"

import * as React from "react"
import Image from "next/image"
import {
  CaretLeftIcon,
  CaretRightIcon,
  MapPinIcon,
  XIcon,
} from "@phosphor-icons/react"

import type { GalleryItem } from "@/app/_data/content"

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = React.useState<number | null>(null)
  const dialogRef = React.useRef<HTMLDialogElement>(null)

  const open = (index: number) => setActive(index)
  const close = React.useCallback(() => setActive(null), [])

  const step = React.useCallback(
    (delta: number) => {
      setActive((current) => {
        if (current === null) return current
        return (current + delta + items.length) % items.length
      })
    },
    [items.length]
  )

  React.useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (active !== null && !dialog.open) {
      dialog.showModal()
    } else if (active === null && dialog.open) {
      dialog.close()
    }
  }, [active])

  React.useEffect(() => {
    if (active === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1)
      if (e.key === "ArrowLeft") step(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, step])

  const current = active === null ? null : items[active]

  return (
    <>
      {/* Masonry via CSS columns */}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {items.map((item, index) => (
          <div key={item.id} className="mb-4 break-inside-avoid">
            <button
              type="button"
              onClick={() => open(index)}
              className="group glass relative block w-full overflow-hidden rounded-lg p-1.5 text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              aria-label={`Perbesar foto: ${item.event}`}
            >
              <span className="relative block overflow-hidden rounded-sm">
                <Image
                  src={item.image}
                  alt={item.alt}
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                  className="h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(7_19_12/0.6),transparent_55%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <span className="pointer-events-none absolute inset-x-2.5 bottom-2.5 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="glass-strong block rounded-md px-3 py-2">
                    <span className="block truncate text-sm font-semibold text-foreground">
                      {item.event}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {item.category}
                      {item.dateLabel ? ` · ${item.dateLabel}` : ""}
                    </span>
                  </span>
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <dialog
        ref={dialogRef}
        onClose={close}
        onClick={(e) => {
          if (e.target === dialogRef.current) close()
        }}
        aria-label="Pratinjau foto kegiatan"
        className="m-auto w-[min(92vw,56rem)] max-w-none bg-transparent p-0 text-foreground backdrop:bg-[rgb(7_19_12/0.7)] backdrop:backdrop-blur-sm"
      >
        {current ? (
          <div className="glass-strong relative overflow-hidden rounded-lg p-2.5">
            <div className="relative overflow-hidden rounded-sm bg-black/20">
              <Image
                src={current.image}
                alt={current.alt}
                sizes="92vw"
                className="h-auto max-h-[72vh] w-full object-contain"
              />
            </div>

            <div className="flex items-start justify-between gap-4 px-2 py-3">
              <div className="min-w-0">
                <p className="text-base font-bold">{current.event}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                  <span>{current.category}</span>
                  {current.dateLabel ? (
                    <span>· {current.dateLabel}</span>
                  ) : null}
                  {current.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon
                        weight="bold"
                        className="size-3"
                        aria-hidden="true"
                      />
                      {current.location}
                    </span>
                  ) : null}
                </p>
              </div>
              <p className="shrink-0 text-xs font-medium text-muted-foreground">
                {active! + 1} / {items.length}
              </p>
            </div>

            {/* Controls */}
            <button
              type="button"
              onClick={close}
              aria-label="Tutup"
              className="glass-strong absolute top-4 right-4 inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <XIcon weight="bold" className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Foto sebelumnya"
              className="glass-strong absolute top-1/2 left-4 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-foreground transition-colors hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <CaretLeftIcon weight="bold" className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Foto berikutnya"
              className="glass-strong absolute top-1/2 right-4 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-foreground transition-colors hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <CaretRightIcon weight="bold" className="size-5" />
            </button>
          </div>
        ) : null}
      </dialog>
    </>
  )
}
