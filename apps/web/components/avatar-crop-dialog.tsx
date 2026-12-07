"use client"

import * as React from "react"
import {
  ArrowCounterClockwiseIcon,
  CheckIcon,
  CircleNotchIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  XIcon,
} from "@phosphor-icons/react"
import { ButtonPrimaryButton } from "@/components/primitives"

const CROP_SIZE = 280
const MAX_OUTPUT_SIZE = 500
const MIN_ZOOM = 1
const MAX_ZOOM = 3
const ZOOM_STEP = 0.05

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

type ImageDimensions = {
  width: number
  height: number
}

/**
 * Modal dialog for cropping a selected profile photo into a 1:1 square
 * (previewed with a circular avatar mask) and exporting a WebP/JPEG blob
 * resized to at most 500x500 via `<canvas>`.
 */
export function AvatarCropDialog({
  imageSrc,
  uploading,
  onCancel,
  onConfirm,
}: {
  imageSrc: string | null
  uploading: boolean
  onCancel: () => void
  onConfirm: (blob: Blob) => void
}) {
  const uid = React.useId()
  const titleId = `${uid}-title`
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const imgRef = React.useRef<HTMLImageElement | null>(null)
  const dragRef = React.useRef<{
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
  } | null>(null)

  const [dimensions, setDimensions] = React.useState<ImageDimensions | null>(
    null
  )
  const [zoom, setZoom] = React.useState(1)
  const [offset, setOffset] = React.useState({ x: 0, y: 0 })
  const [dragging, setDragging] = React.useState(false)

  // Open/close the native <dialog> in sync with `imageSrc`.
  React.useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (imageSrc) {
      setDimensions(null)
      setZoom(1)
      setOffset({ x: 0, y: 0 })
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [imageSrc])

  const baseScale = dimensions
    ? Math.max(CROP_SIZE / dimensions.width, CROP_SIZE / dimensions.height)
    : 1
  const scale = baseScale * zoom
  const dispW = dimensions ? dimensions.width * scale : CROP_SIZE
  const dispH = dimensions ? dimensions.height * scale : CROP_SIZE
  const maxOffsetX = Math.max(0, (dispW - CROP_SIZE) / 2)
  const maxOffsetY = Math.max(0, (dispH - CROP_SIZE) / 2)

  // Keep offset within bounds whenever zoom changes.
  const clampedOffset = {
    x: clamp(offset.x, -maxOffsetX, maxOffsetX),
    y: clamp(offset.y, -maxOffsetY, maxOffsetY),
  }

  function handleImageLoad(event: React.SyntheticEvent<HTMLImageElement>) {
    const img = event.currentTarget
    imgRef.current = img
    setDimensions({
      width: img.naturalWidth || CROP_SIZE,
      height: img.naturalHeight || CROP_SIZE,
    })
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }

  function handleZoomChange(nextZoom: number) {
    const clampedZoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM)
    setZoom(clampedZoom)
    if (!dimensions) return
    const nextScale = baseScale * clampedZoom
    const nextMaxX = Math.max(0, (dimensions.width * nextScale - CROP_SIZE) / 2)
    const nextMaxY = Math.max(
      0,
      (dimensions.height * nextScale - CROP_SIZE) / 2
    )
    setOffset((prev) => ({
      x: clamp(prev.x, -nextMaxX, nextMaxX),
      y: clamp(prev.y, -nextMaxY, nextMaxY),
    }))
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (uploading || !dimensions) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: clampedOffset.x,
      originY: clampedOffset.y,
    }
    setDragging(true)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const dx = event.clientX - drag.startX
    const dy = event.clientY - drag.startY
    setOffset({
      x: clamp(drag.originX + dx, -maxOffsetX, maxOffsetX),
      y: clamp(drag.originY + dy, -maxOffsetY, maxOffsetY),
    })
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null
      setDragging(false)
    }
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    if (uploading || !dimensions) return
    event.preventDefault()
    const delta = event.deltaY < 0 ? 0.1 : -0.1
    handleZoomChange(zoom + delta)
  }

  function handleReset() {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }

  async function handleConfirm() {
    const img = imgRef.current
    if (!img || !dimensions || uploading) return

    const left = CROP_SIZE / 2 - dispW / 2 + clampedOffset.x
    const top = CROP_SIZE / 2 - dispH / 2 + clampedOffset.y
    const srcX = -left / scale
    const srcY = -top / scale
    const srcSize = CROP_SIZE / scale
    const outputSize = Math.max(
      1,
      Math.min(Math.round(srcSize), MAX_OUTPUT_SIZE)
    )

    const canvas = document.createElement("canvas")
    canvas.width = outputSize
    canvas.height = outputSize
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(
      img,
      srcX,
      srcY,
      srcSize,
      srcSize,
      0,
      0,
      outputSize,
      outputSize
    )

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob) {
            resolve(webpBlob)
            return
          }
          canvas.toBlob(resolve, "image/jpeg", 0.9)
        },
        "image/webp",
        0.9
      )
    })

    if (blob) onConfirm(blob)
  }

  const imgLeft = CROP_SIZE / 2 - dispW / 2 + clampedOffset.x
  const imgTop = CROP_SIZE / 2 - dispH / 2 + clampedOffset.y

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (uploading) event.preventDefault()
      }}
      onClose={() => {
        if (!uploading) onCancel()
      }}
      onClick={(event) => {
        if (!uploading && event.target === dialogRef.current) {
          dialogRef.current?.close()
        }
      }}
      className="m-0 size-full max-h-none max-w-none items-center justify-center overscroll-contain bg-transparent p-4 text-foreground backdrop:bg-[rgb(7_19_12/0.6)] backdrop:backdrop-blur-sm open:flex"
    >
      <div className="glass-strong max-h-full w-full max-w-md overflow-y-auto rounded-lg bg-card transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none starting:scale-95 starting:opacity-0">
        <header className="flex items-center justify-between gap-4 border-b border-border bg-foreground/5 px-5 py-4 sm:px-6">
          <h2 id={titleId} className="text-lg font-extrabold">
            Sesuaikan Foto Profil
          </h2>
          <button
            type="button"
            disabled={uploading}
            onClick={() => dialogRef.current?.close()}
            aria-label="Tutup dialog"
            className="chip inline-flex size-9 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            <XIcon weight="bold" aria-hidden="true" className="size-4" />
          </button>
        </header>

        <div className="flex flex-col items-center gap-5 px-5 py-6 sm:px-6">
          <p className="text-center text-xs text-muted-foreground">
            Geser foto untuk mengatur posisi, lalu gunakan slider untuk
            memperbesar atau memperkecil.
          </p>

          {/* Square crop viewport with a circular mask overlay */}
          <div
            role="application"
            aria-label="Area potong foto profil"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            style={{ width: CROP_SIZE, height: CROP_SIZE }}
            className={`relative touch-none overflow-hidden rounded-lg bg-black/80 select-none ${
              dragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {imageSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageSrc}
                alt="Pratinjau foto yang akan dipotong"
                onLoad={handleImageLoad}
                draggable={false}
                style={{
                  width: dispW,
                  height: dispH,
                  left: imgLeft,
                  top: imgTop,
                }}
                className="pointer-events-none absolute max-w-none select-none"
              />
            ) : null}

            {/* Circular cutout mask */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/80"
              style={{ boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.55)" }}
            />
          </div>

          {/* Zoom controls */}
          <div className="flex w-full max-w-[280px] items-center gap-2.5">
            <button
              type="button"
              disabled={uploading || zoom <= MIN_ZOOM}
              onClick={() => handleZoomChange(zoom - 0.15)}
              aria-label="Perkecil"
              className="chip inline-flex size-8 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              <MagnifyingGlassMinusIcon
                weight="bold"
                aria-hidden="true"
                className="size-4"
              />
            </button>
            <input
              type="range"
              aria-label="Perbesar foto"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={ZOOM_STEP}
              value={zoom}
              disabled={uploading || !dimensions}
              onChange={(event) =>
                handleZoomChange(Number.parseFloat(event.target.value))
              }
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-foreground/15 accent-[var(--brand-green)]"
            />
            <button
              type="button"
              disabled={uploading || zoom >= MAX_ZOOM}
              onClick={() => handleZoomChange(zoom + 0.15)}
              aria-label="Perbesar"
              className="chip inline-flex size-8 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              <MagnifyingGlassPlusIcon
                weight="bold"
                aria-hidden="true"
                className="size-4"
              />
            </button>
            <button
              type="button"
              disabled={
                uploading || (zoom === 1 && offset.x === 0 && offset.y === 0)
              }
              onClick={handleReset}
              aria-label="Atur ulang posisi"
              title="Atur ulang posisi"
              className="chip inline-flex size-8 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
            >
              <ArrowCounterClockwiseIcon
                weight="bold"
                aria-hidden="true"
                className="size-4"
              />
            </button>
          </div>
        </div>

        <footer className="flex flex-col-reverse gap-2.5 border-t border-border px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            disabled={uploading}
            onClick={() => dialogRef.current?.close()}
            className="glass inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            Batal
          </button>
          <ButtonPrimaryButton
            type="button"
            disabled={uploading || !dimensions}
            aria-busy={uploading}
            onClick={handleConfirm}
            className="h-10 px-5"
          >
            {uploading ? (
              <CircleNotchIcon
                weight="bold"
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
            ) : (
              <CheckIcon weight="bold" aria-hidden="true" className="size-4" />
            )}
            {uploading ? "Mengunggah…" : "Simpan Foto"}
          </ButtonPrimaryButton>
        </footer>
      </div>
    </dialog>
  )
}
