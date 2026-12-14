"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  CalendarBlankIcon,
  ClockIcon,
  DownloadSimpleIcon,
  GlobeSimpleIcon,
  MapPinIcon,
  XIcon,
} from "@phosphor-icons/react"

import { BrandWatermark, Logo } from "@/components/primitives"
import { formatFee } from "@/lib/format"
import { notify } from "@/lib/notify"
import { generateQrMatrix } from "@/lib/qr"
import type { TicketWithEvent } from "./ticket-card"
import { downloadEventTicketImage } from "./ticket-export"

type TiltState = {
  rotateX: number
  rotateY: number
  glareX: number
  glareY: number
  active: boolean
}

const INITIAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
}

function TicketQrSvg({ code }: { code: string }) {
  const matrix = React.useMemo(() => generateQrMatrix(code), [code])
  const size = matrix.length

  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-sm sm:rounded-xl sm:p-2.5">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="size-60 sm:size-32"
        shapeRendering="crispEdges"
        aria-label={`QR Code tiket ${code}`}
        role="img"
      >
        <rect width={size} height={size} fill="#ffffff" />
        {matrix.map((row, r) =>
          row.map((dark, c) =>
            dark ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill="#072c18"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  )
}

type ModalPhase = "closed" | "entering" | "open" | "closing"

const CLOSE_DURATION_MS = 280

export function TicketDownloadModal({
  ticket,
  memberName,
  open,
  onClose,
}: {
  ticket: TicketWithEvent
  memberName: string
  open: boolean
  onClose: () => void
}) {
  const [mounted, setMounted] = React.useState(false)
  const [downloading, setDownloading] = React.useState(false)
  const [phase, setPhase] = React.useState<ModalPhase>("closed")
  const [tilt, setTilt] = React.useState<TiltState>(INITIAL_TILT)
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null)
  const closeTimerRef = React.useRef<number | null>(null)
  const phaseRef = React.useRef<ModalPhase>("closed")
  const onCloseRef = React.useRef(onClose)
  phaseRef.current = phase
  onCloseRef.current = onClose
  const { event } = ticket

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const requestClose = React.useCallback(() => {
    if (phaseRef.current === "closing" || phaseRef.current === "closed") return
    setTilt(INITIAL_TILT)
    phaseRef.current = "closing"
    setPhase("closing")
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null
      phaseRef.current = "closed"
      setPhase("closed")
      onCloseRef.current()
    }, CLOSE_DURATION_MS)
  }, [])

  React.useEffect(() => {
    if (!open) {
      phaseRef.current = "closed"
      setPhase("closed")
      return
    }

    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }

    phaseRef.current = "entering"
    setPhase("entering")
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        phaseRef.current = "open"
        setPhase("open")
        closeButtonRef.current?.focus({ preventScroll: true })
      })
    })

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") requestClose()
    }
    window.addEventListener("keydown", onKeyDown)

    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [open, requestClose])

  React.useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return
    const rect = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width
    const ny = (e.clientY - rect.top) / rect.height
    setTilt({
      rotateX: (0.5 - ny) * 12,
      rotateY: (nx - 0.5) * 16,
      glareX: nx * 100,
      glareY: ny * 100,
      active: true,
    })
  }

  function handlePointerLeave() {
    setTilt(INITIAL_TILT)
  }

  async function handleDownload() {
    if (downloading) return
    setDownloading(true)
    try {
      await downloadEventTicketImage(ticket, memberName)
    } catch {
      notify.failed(
        "Gagal mengunduh tiket. Silakan coba lagi beberapa saat lagi."
      )
    } finally {
      setDownloading(false)
    }
  }

  if ((!open && phase === "closed") || !mounted) return null

  const isVisible = phase === "open"

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`ticket-download-modal-${ticket.id}`}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 py-14 sm:items-center sm:p-6"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`fixed inset-0 bg-[radial-gradient(circle_at_center,rgb(0_0_0/0.68),rgb(0_0_0/0.86))] backdrop-blur-sm transition-opacity duration-300 ease-out ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Close button */}
      <button
        ref={closeButtonRef}
        type="button"
        onClick={requestClose}
        aria-label="Tutup popup tiket"
        className={`fixed top-4 right-4 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/90 backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-black/65 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none sm:top-6 sm:right-6 ${
          isVisible ? "scale-100 opacity-100" : "scale-90 opacity-0"
        }`}
      >
        <XIcon className="size-5" aria-hidden="true" />
      </button>

      {/* Modal content */}
      <div
        className={`relative z-10 flex w-full max-w-[44rem] flex-col items-center gap-6 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] [perspective:1400px] ${
          isVisible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-5 scale-95 opacity-0"
        }`}
      >
        <h2 id={`ticket-download-modal-${ticket.id}`} className="sr-only">
          Tiket Event {event.title}
        </h2>

        {/* Interactive 3D tilt boarding-pass ticket card */}
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          }}
          className="relative w-full overflow-hidden rounded-[1.35rem] bg-[linear-gradient(145deg,#072c18,#105126_55%,#1f6324)] text-white shadow-[0_30px_60px_-24px_rgb(10_58_32/0.85)] ring-1 ring-white/25 transition-transform duration-200 ease-out will-change-transform ring-inset"
        >
          {/* Glows, dot grid & watermark */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_100%,rgb(249_115_22/0.45),transparent_55%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,rgb(190_242_100/0.24),transparent_50%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.18)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom_left,black,transparent_75%)] bg-[length:22px_22px]" />
          <BrandWatermark className="pointer-events-none absolute top-8 left-1/3 w-72 opacity-50" />

          {/* Holographic sheen */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgb(255 255 255 / 0.24), rgb(190 242 100 / 0.1) 28%, transparent 62%)`,
            }}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
              tilt.active ? "opacity-100" : "opacity-0"
            }`}
          />

          <div className="relative grid sm:grid-cols-[1fr_14rem]">
            {/* Left main pass */}
            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <Logo tone="light" markClassName="h-6" />

                <div className="mt-6">
                  <p className="text-[11px] font-bold tracking-wider text-orange-300 uppercase">
                    {event.category}
                  </p>
                  <h3 className="mt-1 text-xl leading-snug font-extrabold sm:text-2xl">
                    {event.title}
                  </h3>

                  <div className="mt-3 flex flex-col gap-1.5 text-xs text-white/85 sm:text-sm">
                    <p className="inline-flex items-center gap-2">
                      <CalendarBlankIcon
                        weight="bold"
                        className="size-4 shrink-0"
                      />
                      <span>{event.dateLabel}</span>
                    </p>
                    {event.timeLabel ? (
                      <p className="inline-flex items-center gap-2">
                        <ClockIcon weight="bold" className="size-4 shrink-0" />
                        <span>{event.timeLabel}</span>
                      </p>
                    ) : null}
                    <p className="inline-flex items-center gap-2">
                      {event.isOnline ? (
                        <GlobeSimpleIcon
                          weight="bold"
                          className="size-4 shrink-0"
                        />
                      ) : (
                        <MapPinIcon weight="bold" className="size-4 shrink-0" />
                      )}
                      <span>{event.location}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
                <div>
                  <p className="text-[10px] font-semibold tracking-wider text-white/60 uppercase">
                    Peserta
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold">
                    {memberName}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-wider text-white/60 uppercase">
                    Biaya
                  </p>
                  <p className="mt-0.5 text-sm font-bold">
                    {formatFee(ticket.price)}
                  </p>
                </div>
              </div>
            </div>

            {/* Right QR stub */}
            <div className="relative flex flex-col items-center justify-between gap-4 border-t border-dashed border-white/25 p-6 text-center sm:border-t-0 sm:border-l">
              {/* Tear notches */}
              <span
                aria-hidden="true"
                className="hidden size-5 rounded-full bg-black/80 sm:absolute sm:-top-2.5 sm:-left-2.5 sm:block"
              />
              <span
                aria-hidden="true"
                className="hidden size-5 rounded-full bg-black/80 sm:absolute sm:-bottom-2.5 sm:-left-2.5 sm:block"
              />

              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[linear-gradient(135deg,#bef264,#4ade80)] px-4 py-2 text-xs font-bold text-[#052e16] shadow-[0_4px_16px_rgb(190_242_100/0.35),inset_0_1px_0_rgb(255_255_255/0.6)] transition hover:brightness-105 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-lime-300 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
              >
                <DownloadSimpleIcon
                  weight="bold"
                  className="size-4"
                  aria-hidden="true"
                />
                <span>
                  {downloading ? "Mengunduh..." : "Download Tiket"}
                </span>
              </button>

              <TicketQrSvg code={ticket.ticketCode} />

              <div>
                <p className="text-[10px] font-semibold tracking-wider text-white/60 uppercase">
                  Kode Tiket
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-lime-300">
                  {ticket.ticketCode}
                </p>
                <p className="mt-1 text-[11px] text-white/60">
                  Scan saat check-in
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action pills */}
        <div
          className={`flex flex-wrap items-center justify-center gap-2.5 transition-all duration-400 ease-out ${
            isVisible
              ? "translate-y-0 opacity-100 delay-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={requestClose}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-5 py-2 text-sm font-semibold text-neutral-900 transition hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:outline-none"
          >
            <span>Tutup</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
