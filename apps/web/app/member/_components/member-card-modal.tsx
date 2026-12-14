"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import {
  ArrowsClockwiseIcon,
  ArrowUpRightIcon,
  DownloadSimpleIcon,
  StarIcon,
  XIcon,
} from "@phosphor-icons/react"

import { site } from "@/app/_data/content"
import { MembershipCardFace } from "@/components/membership-card"
import { BrandWatermark, Logo } from "@/components/primitives"
import type { Member } from "@/lib/dal"
import { formatMonthYear } from "@/lib/format"
import { notify } from "@/lib/notify"
import { downloadMemberCardImage } from "./member-card-export"

export type CardRect = {
  left: number
  top: number
  width: number
  height: number
}

type TiltState = {
  rotateX: number
  rotateY: number
  glareX: number
  glareY: number
  active: boolean
}

type ModalPhase = "closed" | "measuring" | "entering" | "open" | "closing"

const INITIAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
}

const OPEN_DURATION_MS = 950
const CLOSE_DURATION_MS = 700
const SMOOTH_EASE = "cubic-bezier(0.22, 0.9, 0.28, 1)"

function computeFlipDelta(origin: CardRect, target: CardRect) {
  const dx = origin.left + origin.width / 2 - (target.left + target.width / 2)
  const dy = origin.top + origin.height / 2 - (target.top + target.height / 2)
  const scale = target.width > 0 ? origin.width / target.width : 1
  return { dx, dy, scale }
}

const INITIAL_TRANSFORM = "translate3d(0px, 0px, 0) scale(1) rotateY(0deg)"

export function MemberCardModal({
  member,
  open,
  originRect,
  onClose,
}: {
  member: Member
  open: boolean
  originRect: CardRect | null
  onClose: () => void
}) {
  const [flipped, setFlipped] = React.useState(false)
  const [downloading, setDownloading] = React.useState(false)
  const [tilt, setTilt] = React.useState<TiltState>(INITIAL_TILT)
  const [phase, setPhase] = React.useState<ModalPhase>("closed")
  const [flipTransform, setFlipTransform] =
    React.useState<string>(INITIAL_TRANSFORM)

  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null)
  const cardStageRef = React.useRef<HTMLDivElement | null>(null)
  const flightContainerRef = React.useRef<HTMLDivElement | null>(null)
  const flipWrapperRef = React.useRef<HTMLDivElement | null>(null)
  const targetRectRef = React.useRef<CardRect | null>(null)
  const closeTimerRef = React.useRef<number | null>(null)
  const phaseRef = React.useRef<ModalPhase>("closed")
  phaseRef.current = phase

  const joinedYear = member.joinedAt.slice(0, 4)
  const badge = `Sejak ${joinedYear}`
  const shortCode = `PSDV-${joinedYear}-${member.id.slice(-6).toUpperCase()}`
  const domicile =
    [member.profile?.regency, member.profile?.province]
      .filter(Boolean)
      .join(", ") || null

  const finishClose = React.useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    phaseRef.current = "closed"
    setPhase("closed")
    setFlipped(false)
    setTilt(INITIAL_TILT)
    setFlipTransform(INITIAL_TRANSFORM)
    onClose()
  }, [onClose])

  const requestClose = React.useCallback(() => {
    if (phaseRef.current === "closing" || phaseRef.current === "closed") return

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    setTilt(INITIAL_TILT)

    if (reducedMotion || !originRect || !targetRectRef.current) {
      finishClose()
      return
    }

    const { dx, dy, scale } = computeFlipDelta(
      originRect,
      targetRectRef.current
    )
    // If the user flipped to the back face (inner rotateY(180deg)), land outer
    // at 180deg so total rotation is 360deg (front face) without running two
    // competing 3D transitions simultaneously.
    const endRotateY = flipped ? 180 : 0

    phaseRef.current = "closing"
    setPhase("closing")
    setFlipTransform(
      `translate3d(${dx}px, ${dy}px, 0) scale(${scale}) rotateY(${endRotateY}deg)`
    )

    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
    }
    // Safety fallback in case transitionend doesn't fire (e.g. tab backgrounded).
    closeTimerRef.current = window.setTimeout(
      finishClose,
      CLOSE_DURATION_MS + 80
    )
  }, [finishClose, flipped, originRect])

  const requestCloseRef = React.useRef(requestClose)
  requestCloseRef.current = requestClose

  // Lock body scroll (compensating scrollbar width to avoid layout shift) and listen for Escape.
  React.useEffect(() => {
    if (!open) {
      phaseRef.current = "closed"
      setPhase("closed")
      setFlipped(false)
      setTilt(INITIAL_TILT)
      setFlipTransform(INITIAL_TRANSFORM)
      return
    }

    const previousOverflow = document.body.style.overflow
    const previousPaddingRight = document.body.style.paddingRight
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = "hidden"
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        requestCloseRef.current()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.body.style.paddingRight = previousPaddingRight
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  // Clean up close timer on unmount.
  React.useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  // FLIP animation: measure centered target, snap to originRect, then spin & fly to center.
  React.useLayoutEffect(() => {
    if (!open) return

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    const container = flightContainerRef.current

    if (!container || !originRect || reducedMotion) {
      setFlipTransform(INITIAL_TRANSFORM)
      setPhase("open")
      closeButtonRef.current?.focus()
      return
    }

    // Measure the untransformed outer container so targetRect is always exact,
    // regardless of any transform on flipWrapperRef.
    const rect = container.getBoundingClientRect()
    targetRectRef.current = {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    }

    const { dx, dy, scale } = computeFlipDelta(
      originRect,
      targetRectRef.current
    )

    // Snap immediately to the source card's exact position and size.
    setPhase("measuring")
    setFlipTransform(
      `translate3d(${dx}px, ${dy}px, 0) scale(${scale}) rotateY(0deg)`
    )

    let timerId = 0
    let raf2 = 0
    const raf1 = requestAnimationFrame(() => {
      // Force layout and wait one more frame so the starting transform is painted.
      container.getBoundingClientRect()
      raf2 = requestAnimationFrame(() => {
        setPhase("entering")
        setFlipTransform("translate3d(0px, 0px, 0) scale(1) rotateY(360deg)")

        timerId = window.setTimeout(() => {
          setPhase("open")
          closeButtonRef.current?.focus()
        }, OPEN_DURATION_MS)
      })
    })

    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      if (timerId) window.clearTimeout(timerId)
    }
  }, [open, originRect])

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (phase !== "open") return
    if (event.pointerType === "touch") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const el = cardStageRef.current
    if (!el) return

    const rect = el.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height

    const rotateY = (x - 0.5) * 26
    const rotateX = (0.5 - y) * 22

    setTilt({
      rotateX,
      rotateY,
      glareX: Math.round(x * 100),
      glareY: Math.round(y * 100),
      active: true,
    })
  }

  function handlePointerLeave() {
    setTilt(INITIAL_TILT)
  }

  async function handleDownload() {
    if (downloading || isAnimating) return
    setDownloading(true)
    try {
      await downloadMemberCardImage(member, flipped ? "back" : "front")
    } catch {
      notify.failed("Gagal mengunduh gambar kartu member. Coba lagi.")
    } finally {
      setDownloading(false)
    }
  }

  if (!open || typeof document === "undefined") {
    return null
  }

  const isVisible = phase === "entering" || phase === "open"
  const isAnimating = phase === "entering" || phase === "closing"

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-card-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop (scrim without full-screen blur so 3D flight stays 60fps) */}
      <div
        aria-hidden="true"
        onClick={requestClose}
        className={`absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(0_0_0/0.68),rgb(0_0_0/0.86))] transition-opacity duration-500 ease-out ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Close button in top-right */}
      <button
        ref={closeButtonRef}
        type="button"
        onClick={requestClose}
        aria-label="Tutup popup kartu member"
        className={`fixed top-4 right-4 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/90 backdrop-blur-md transition-all duration-500 hover:scale-105 hover:bg-black/65 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:outline-none sm:top-6 sm:right-6 ${
          isVisible ? "scale-100 opacity-100" : "scale-90 opacity-0"
        }`}
      >
        <XIcon className="size-5" aria-hidden="true" />
      </button>

      {/* Modal content */}
      <div className="relative z-10 flex w-full max-w-[30rem] flex-col items-center gap-5">
        <h2 id="member-card-modal-title" className="sr-only">
          Kartu Member {member.name}
        </h2>

        {/* FLIP + 3D spin flight wrapper */}
        <div ref={flightContainerRef} className="w-full [perspective:1400px]">
          <div
            ref={flipWrapperRef}
            onTransitionEnd={(event) => {
              if (
                phase === "closing" &&
                event.target === flipWrapperRef.current &&
                event.propertyName === "transform"
              ) {
                finishClose()
              }
            }}
            style={{
              transform: flipTransform,
              transition:
                phase === "measuring"
                  ? "none"
                  : phase === "closing"
                    ? `transform ${CLOSE_DURATION_MS}ms ${SMOOTH_EASE}`
                    : `transform ${OPEN_DURATION_MS}ms ${SMOOTH_EASE}`,
            }}
            className="w-full will-change-transform [transform-style:preserve-3d]"
          >
            {/* Interactive 3D tilt + click-to-flip card */}
            <div
              ref={cardStageRef}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (!isAnimating) setFlipped((prev) => !prev)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  if (!isAnimating) setFlipped((prev) => !prev)
                }
              }}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              aria-pressed={flipped}
              aria-label={
                flipped
                  ? "Kartu member tampak belakang. Klik untuk melihat tampak depan."
                  : "Kartu member tampak depan. Klik untuk melihat tampak belakang."
              }
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
              }}
              className="group relative block w-full cursor-pointer rounded-[1.1rem] text-left transition-transform duration-200 ease-out will-change-transform [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-black/50 focus-visible:outline-none"
            >
              {/* Flip container */}
              <div
                className={`relative w-full transition-transform duration-900 ease-[cubic-bezier(0.22,0.9,0.28,1)] [transform-style:preserve-3d] ${
                  flipped ? "[transform:rotateY(180deg)]" : ""
                }`}
              >
                {/* Front face */}
                <div className="relative [backface-visibility:hidden]">
                  <MembershipCardFace
                    name={member.name}
                    badge={badge}
                    isMentor={member.isMentor}
                    hoverEffect={false}
                  />
                  {/* Dynamic pointer-following holographic sheen */}
                  <div
                    aria-hidden="true"
                    style={{
                      background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgb(255 255 255 / 0.28), rgb(190 242 100 / 0.12) 28%, transparent 62%)`,
                    }}
                    className={`pointer-events-none absolute inset-0 rounded-[1.1rem] transition-opacity duration-300 ${
                      tilt.active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </div>

                {/* Back face */}
                <div className="[container-type:inline-size] absolute inset-0 aspect-[1.586] [transform:rotateY(180deg)] overflow-hidden rounded-[1.1rem] bg-[linear-gradient(145deg,#072c18,#105126_55%,#1f6324)] text-white shadow-[0_30px_60px_-24px_rgb(10_58_32/0.85)] ring-1 ring-white/25 [backface-visibility:hidden] ring-inset">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_100%,rgb(249_115_22/0.5),transparent_50%)]" />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_100%_0%,rgb(190_242_100/0.22),transparent_45%)]" />
                  <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.18)_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom_left,black,transparent_75%)] bg-[length:5cqw_5cqw]" />
                  <BrandWatermark className="absolute -bottom-[16cqw] -left-[10cqw] w-[54cqw] opacity-60" />

                  {/* Dynamic pointer-following holographic sheen on back */}
                  <div
                    aria-hidden="true"
                    style={{
                      background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgb(255 255 255 / 0.24), rgb(190 242 100 / 0.1) 28%, transparent 62%)`,
                    }}
                    className={`pointer-events-none absolute inset-0 rounded-[1.1rem] transition-opacity duration-300 ${
                      tilt.active ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <div className="relative flex h-full flex-col justify-between">
                    {/* Top magnetic strip */}
                    <div className="pt-[4.5cqw]">
                      <div className="h-[8.5cqw] w-full bg-[linear-gradient(90deg,rgb(0_0_0/0.55),rgb(0_0_0/0.35)_50%,rgb(0_0_0/0.55))] backdrop-blur-sm" />
                    </div>

                    {/* Member metadata */}
                    <div className="flex flex-1 flex-col justify-between px-[6.5cqw] pt-[3.5cqw] pb-[5.5cqw]">
                      <div className="flex items-start justify-between gap-[3cqw]">
                        <div className="min-w-0">
                          <p className="truncate text-[4.8cqw] leading-tight font-bold">
                            {member.name}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              void handleDownload()
                            }}
                            disabled={downloading}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/12 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
                          >
                            <DownloadSimpleIcon
                              className="size-4"
                              aria-hidden="true"
                            />
                            <span>
                              {downloading ? "Mengunduh..." : "Unduh Kartu"}
                            </span>
                          </button>

                          {member.profile?.username ? (
                            <p className="mt-[0.8cqw] truncate font-mono text-[3cqw] text-lime-200/90">
                              @{member.profile.username}
                            </p>
                          ) : null}
                        </div>
                        {member.isMentor ? (
                          <span className="inline-flex shrink-0 items-center gap-[1.2cqw] rounded-full bg-[image:linear-gradient(135deg,#f59e0b,#ea580c)] px-[2.6cqw] py-[1cqw] text-[2.6cqw] leading-none font-bold tracking-[0.16em] text-white">
                            <StarIcon
                              weight="fill"
                              aria-hidden="true"
                              className="size-[3cqw]"
                            />
                            MENTOR
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full border border-white/25 bg-white/10 px-[2.6cqw] py-[1cqw] text-[2.6cqw] leading-none font-semibold tracking-[0.16em] text-white/90">
                            MEMBER
                          </span>
                        )}
                      </div>

                      <dl className="grid grid-cols-2 gap-x-[4cqw] gap-y-[2cqw] text-[2.9cqw]">
                        <div>
                          <dt className="text-white/60">Bergabung Sejak</dt>
                          <dd className="font-semibold text-white">
                            {formatMonthYear(member.joinedAt)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-white/60">
                            {domicile ? "Domisili" : "ID Anggota"}
                          </dt>
                          <dd className="truncate font-semibold text-white">
                            {domicile ?? shortCode}
                          </dd>
                        </div>
                      </dl>

                      <div className="flex items-center justify-between border-t border-white/15 pt-[2.5cqw]">
                        <Logo tone="light" markClassName="h-[5.5cqw]" />
                        <span className="font-mono text-[2.6cqw] tracking-wider text-white/70">
                          {site.url.replace(/^https?:\/\//, "")}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hint & interactive controls */}
        <div
          className={`flex flex-col items-center gap-4 transition-all duration-500 ease-out ${
            isVisible
              ? "translate-y-0 opacity-100 delay-300"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/12 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:outline-none"
            >
              <ArrowsClockwiseIcon className="size-4" aria-hidden="true" />
              <span>{flipped ? "Lihat Depan" : "Balik Kartu"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/12 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
            >
              <DownloadSimpleIcon className="size-4" aria-hidden="true" />
              <span>{downloading ? "Mengunduh..." : "Unduh Kartu"}</span>
            </button>

            {member.profile?.username ? (
              <Link
                href={`/profile/${member.profile.username}`}
                onClick={requestClose}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:outline-none"
              >
                <span>Profil Publik</span>
                <ArrowUpRightIcon className="size-4" aria-hidden="true" />
              </Link>
            ) : null}

            <button
              type="button"
              onClick={requestClose}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-900 transition hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:outline-none"
            >
              <span>Tutup</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
