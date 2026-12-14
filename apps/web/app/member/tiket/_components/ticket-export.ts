"use client"

import logoDark from "@/assets/pasuruandev/logo/logo-dark.svg"
import { site } from "@/app/_data/content"
import { formatFee } from "@/lib/format"
import { generateQrMatrix } from "@/lib/qr"
import type { TicketWithEvent } from "./ticket-card"

const STORY_WIDTH = 1080
const STORY_HEIGHT = 1920

const CARD_WIDTH = 920
const CARD_HEIGHT = 1520
const CARD_RADIUS = 44

const BRAND_WATERMARK_PATHS = [
  "M0 360.768L178.975 257.454L357.935 360.768L178.975 464.104V857.971L0 754.638V360.768Z",
  "M304.812 526.097L736.937 257.454V464.104L304.812 732.747V526.097Z",
  "M304.812 0L736.937 257.456V464.107L304.812 206.65V0Z",
]

function getFontFamilies(): { sans: string; mono: string } {
  const bodyFont = getComputedStyle(document.body).fontFamily.trim()
  const rootStyle = getComputedStyle(document.documentElement)
  const monoVar = rootStyle.getPropertyValue("--font-mono").trim()
  return {
    sans: bodyFont || '"DM Sans", ui-sans-serif, system-ui, sans-serif',
    mono: monoVar || '"Geist Mono", ui-monospace, monospace',
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function createAngleGradient(
  ctx: CanvasRenderingContext2D,
  deg: number,
  w: number,
  h: number
): CanvasGradient {
  const rad = ((deg - 90) * Math.PI) / 180
  const halfDiag =
    (Math.abs(w * Math.cos(rad)) + Math.abs(h * Math.sin(rad))) / 2
  const cx = w / 2
  const cy = h / 2
  return ctx.createLinearGradient(
    cx - Math.cos(rad) * halfDiag,
    cy - Math.sin(rad) * halfDiag,
    cx + Math.cos(rad) * halfDiag,
    cy + Math.sin(rad) * halfDiag
  )
}

function drawDotGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  step: number,
  dotRadius: number,
  maxAlpha: number,
  direction: "to-bottom-left" | "uniform"
) {
  ctx.save()
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      let mask = 1
      if (direction === "to-bottom-left") {
        const nx = x / width
        const ny = y / height
        mask = Math.max(0, Math.min(1, (nx + (1 - ny) - 0.5) / 0.8))
      }
      const alpha = maxAlpha * mask
      if (alpha <= 0.004) continue
      ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(4)})`
      ctx.beginPath()
      ctx.arc(x, y, dotRadius, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

function drawBrandWatermark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  opacity: number
) {
  const scale = width / 737
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.globalAlpha = opacity
  for (const d of BRAND_WATERMARK_PATHS) {
    const path = new Path2D(d)
    ctx.strokeStyle = "rgba(255,255,255,0.22)"
    ctx.lineWidth = 4
    ctx.stroke(path)
    ctx.fillStyle = "rgba(255,255,255,0.06)"
    ctx.fill(path)
  }
  ctx.restore()
}

function drawRotatedStackedCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  angleDeg: number,
  colorStart: string,
  colorEnd: string
) {
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate((angleDeg * Math.PI) / 180)
  const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2)
  grad.addColorStop(0, colorStart)
  grad.addColorStop(1, colorEnd)
  ctx.globalAlpha = 0.28
  ctx.fillStyle = grad
  traceRoundedRect(ctx, -w / 2, -h / 2, w, h, r)
  ctx.fill()
  ctx.restore()
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let current = ""

  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (ctx.measureText(next).width <= maxWidth) {
      current = next
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length === maxLines) break
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current)
  }
  if (lines.length === maxLines) {
    const lastIdx = maxLines - 1
    let last = lines[lastIdx] ?? ""
    if (
      words.join(" ").length > lines.join(" ").length &&
      ctx.measureText(`${last}…`).width <= maxWidth
    ) {
      last = `${last}…`
      lines[lastIdx] = last
    }
  }
  return lines
}

function statusDisplayLabel(status: TicketWithEvent["status"]): string {
  switch (status) {
    case "menunggu_verifikasi":
      return "MENUNGGU VERIFIKASI"
    case "menunggu_pembayaran":
      return "MENUNGGU PEMBAYARAN"
    case "digunakan":
      return "DIGUNAKAN"
    case "dibatalkan":
      return "DIBATALKAN"
    case "terkonfirmasi":
    default:
      return "TERKONFIRMASI"
  }
}

function drawQrBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  boxSize: number
) {
  const matrix = generateQrMatrix(text)
  const count = matrix.length

  ctx.save()
  ctx.fillStyle = "#ffffff"
  traceRoundedRect(ctx, x, y, boxSize, boxSize, 28)
  ctx.fill()

  const quiet = 24
  const moduleSize = (boxSize - quiet * 2) / count
  ctx.fillStyle = "#072c18"

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!matrix[r]![c]) continue
      const mx = x + quiet + c * moduleSize
      const my = y + quiet + r * moduleSize
      ctx.fillRect(
        mx,
        my,
        Math.ceil(moduleSize * 1.02),
        Math.ceil(moduleSize * 1.02)
      )
    }
  }
  ctx.restore()
}

function renderVerticalTicketCardCanvas(
  ticket: TicketWithEvent,
  memberName: string,
  logoImg: HTMLImageElement | null,
  fonts: { sans: string; mono: string }
): HTMLCanvasElement {
  const { event } = ticket
  const canvas = document.createElement("canvas")
  canvas.width = CARD_WIDTH
  canvas.height = CARD_HEIGHT
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas context unavailable")

  ctx.save()
  traceRoundedRect(ctx, 0, 0, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS)
  ctx.clip()

  // Green brand gradient
  const bgGrad = createAngleGradient(ctx, 155, CARD_WIDTH, CARD_HEIGHT)
  bgGrad.addColorStop(0, "#072c18")
  bgGrad.addColorStop(0.55, "#105126")
  bgGrad.addColorStop(1, "#1f6324")
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  // Orange bottom-left & lime top-right glows
  const orangeGlow = ctx.createRadialGradient(
    0,
    CARD_HEIGHT * 0.65,
    0,
    0,
    CARD_HEIGHT * 0.65,
    CARD_WIDTH * 0.75
  )
  orangeGlow.addColorStop(0, "rgba(249, 115, 22, 0.38)")
  orangeGlow.addColorStop(1, "rgba(249, 115, 22, 0)")
  ctx.fillStyle = orangeGlow
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  const limeGlow = ctx.createRadialGradient(
    CARD_WIDTH,
    0,
    0,
    CARD_WIDTH,
    0,
    CARD_WIDTH * 0.65
  )
  limeGlow.addColorStop(0, "rgba(190, 242, 100, 0.24)")
  limeGlow.addColorStop(1, "rgba(190, 242, 100, 0)")
  ctx.fillStyle = limeGlow
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  drawDotGrid(ctx, CARD_WIDTH, CARD_HEIGHT, 40, 1.8, 0.18, "to-bottom-left")
  drawBrandWatermark(ctx, 380, 40, 620, 0.45)

  const padX = 64
  const padY = 58
  const contentW = CARD_WIDTH - padX * 2
  const centerX = CARD_WIDTH / 2

  // Top bar: Logo + Status pill
  if (logoImg) {
    const logoH = 42
    const logoW = (logoImg.width / Math.max(1, logoImg.height)) * logoH
    ctx.drawImage(logoImg, padX, padY, logoW, logoH)
  }

  const statusText = statusDisplayLabel(ticket.status)
  ctx.font = `700 18px ${fonts.mono}`
  const statusW = Math.min(340, ctx.measureText(statusText).width + 40)
  const statusH = 40
  const statusX = CARD_WIDTH - padX - statusW
  const statusY = padY

  ctx.fillStyle = "rgba(255, 255, 255, 0.14)"
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)"
  ctx.lineWidth = 1.5
  traceRoundedRect(ctx, statusX, statusY, statusW, statusH, 999)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = "#ffffff"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(
    statusText,
    statusX + statusW / 2,
    statusY + statusH / 2 + 1,
    statusW - 16
  )

  // Category eyebrow
  ctx.textAlign = "left"
  ctx.textBaseline = "top"
  ctx.font = `700 22px ${fonts.sans}`
  ctx.fillStyle = "#fdba74"
  ctx.fillText(event.category.toUpperCase(), padX, 146)

  // Event Title
  ctx.font = `800 48px ${fonts.sans}`
  ctx.fillStyle = "#ffffff"
  const titleLines = wrapLines(ctx, event.title, contentW, 2)
  let titleY = 188
  for (const line of titleLines) {
    ctx.fillText(line, padX, titleY)
    titleY += 58
  }

  // Date, Time, Location
  const metaY = Math.max(326, titleY + 18)
  ctx.font = `600 26px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)"
  const datePart = event.timeLabel
    ? `${event.dateLabel}  •  ${event.timeLabel}`
    : event.dateLabel
  ctx.fillText(datePart, padX, metaY, contentW)

  ctx.font = `500 24px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)"
  ctx.fillText(event.location, padX, metaY + 42, contentW)

  // Participant & Fee row
  const infoY = 466
  ctx.font = `600 18px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)"
  ctx.fillText("PESERTA", padX, infoY)
  ctx.fillText("BIAYA", padX + 490, infoY)

  ctx.font = `700 32px ${fonts.sans}`
  ctx.fillStyle = "#ffffff"
  ctx.fillText(memberName, padX, infoY + 32, 450)
  ctx.fillText(formatFee(ticket.price), padX + 490, infoY + 32, 290)

  // Horizontal dashed tear-line
  const stubY = 580
  ctx.save()
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)"
  ctx.lineWidth = 2.5
  ctx.setLineDash([14, 12])
  ctx.beginPath()
  ctx.moveTo(42, stubY)
  ctx.lineTo(CARD_WIDTH - 42, stubY)
  ctx.stroke()
  ctx.restore()

  // Bottom-center large QR code section
  const qrSize = 680
  const qrX = Math.round(centerX - qrSize / 2)
  const qrY = 626
  drawQrBox(ctx, ticket.ticketCode, qrX, qrY, qrSize)

  ctx.textAlign = "center"
  ctx.textBaseline = "top"
  ctx.font = `600 20px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)"
  ctx.fillText("KODE TIKET", centerX, qrY + qrSize + 28)

  ctx.font = `700 38px ${fonts.mono}`
  ctx.fillStyle = "#bef264"
  ctx.fillText(ticket.ticketCode, centerX, qrY + qrSize + 60, contentW)

  ctx.font = `500 22px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)"
  ctx.fillText(
    "Tunjukkan QR Code ini saat check-in",
    centerX,
    qrY + qrSize + 116
  )

  // Inner subtle border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)"
  ctx.lineWidth = 3
  traceRoundedRect(ctx, 1.5, 1.5, CARD_WIDTH - 3, CARD_HEIGHT - 3, CARD_RADIUS)
  ctx.stroke()
  ctx.restore()

  // Left & right semicircular ticket cutouts along stubY
  ctx.save()
  ctx.globalCompositeOperation = "destination-out"
  ctx.beginPath()
  ctx.arc(0, stubY, 26, 0, Math.PI * 2)
  ctx.arc(CARD_WIDTH, stubY, 26, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  return canvas
}

function drawStoryFrame(
  ctx: CanvasRenderingContext2D,
  cardCanvas: HTMLCanvasElement,
  logoImg: HTMLImageElement | null,
  fonts: { sans: string; mono: string }
) {
  // IG Story backdrop
  const bg = createAngleGradient(ctx, 160, STORY_WIDTH, STORY_HEIGHT)
  bg.addColorStop(0, "#05190e")
  bg.addColorStop(0.5, "#092d19")
  bg.addColorStop(1, "#061e11")
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  // Radial aurora glows
  const glow1 = ctx.createRadialGradient(
    STORY_WIDTH * 0.12,
    STORY_HEIGHT * 0.1,
    0,
    STORY_WIDTH * 0.12,
    STORY_HEIGHT * 0.1,
    STORY_WIDTH * 0.85
  )
  glow1.addColorStop(0, "rgba(22, 163, 74, 0.28)")
  glow1.addColorStop(1, "rgba(22, 163, 74, 0)")
  ctx.fillStyle = glow1
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  const glow2 = ctx.createRadialGradient(
    STORY_WIDTH * 0.88,
    STORY_HEIGHT * 0.56,
    0,
    STORY_WIDTH * 0.88,
    STORY_HEIGHT * 0.56,
    STORY_WIDTH * 0.85
  )
  glow2.addColorStop(0, "rgba(249, 115, 22, 0.22)")
  glow2.addColorStop(1, "rgba(249, 115, 22, 0)")
  ctx.fillStyle = glow2
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  const glow3 = ctx.createRadialGradient(
    STORY_WIDTH * 0.15,
    STORY_HEIGHT * 0.9,
    0,
    STORY_WIDTH * 0.15,
    STORY_HEIGHT * 0.9,
    STORY_WIDTH * 0.75
  )
  glow3.addColorStop(0, "rgba(190, 242, 100, 0.14)")
  glow3.addColorStop(1, "rgba(190, 242, 100, 0)")
  ctx.fillStyle = glow3
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  drawDotGrid(ctx, STORY_WIDTH, STORY_HEIGHT, 54, 1.4, 0.07, "uniform")
  drawBrandWatermark(ctx, STORY_WIDTH - 420, STORY_HEIGHT - 560, 680, 0.16)

  const centerX = STORY_WIDTH / 2

  // Top branding (above IG Story safe zone)
  if (logoImg) {
    const logoH = 44
    const logoW = (logoImg.width / Math.max(1, logoImg.height)) * logoH
    ctx.drawImage(logoImg, centerX - logoW / 2, 100, logoW, logoH)
  }

  ctx.save()
  ctx.textAlign = "center"
  ctx.textBaseline = "top"
  ctx.font = `700 22px ${fonts.mono}`
  ctx.fillStyle = "rgba(190, 242, 100, 0.92)"
  ctx.fillText("EVENT PASS  •  PASURUANDEV", centerX, 166)
  ctx.restore()

  // Centered vertical ticket card in the middle of the IG Story
  const frameCardW = 860
  const frameCardH = Math.round((frameCardW * CARD_HEIGHT) / CARD_WIDTH)
  const frameCardX = Math.round((STORY_WIDTH - frameCardW) / 2)
  const frameCardY = Math.round((STORY_HEIGHT - frameCardH) / 2) + 20
  const frameCardR = Math.round((frameCardW * CARD_RADIUS) / CARD_WIDTH)

  drawRotatedStackedCard(
    ctx,
    frameCardX,
    frameCardY,
    frameCardW,
    frameCardH,
    frameCardR,
    -3.8,
    "#fdba74",
    "#ea580c"
  )
  drawRotatedStackedCard(
    ctx,
    frameCardX,
    frameCardY,
    frameCardW,
    frameCardH,
    frameCardR,
    2.2,
    "#bef264",
    "#4ade80"
  )

  ctx.save()
  ctx.shadowColor = "rgba(0, 0, 0, 0.55)"
  ctx.shadowBlur = 64
  ctx.shadowOffsetY = 26
  traceRoundedRect(
    ctx,
    frameCardX,
    frameCardY,
    frameCardW,
    frameCardH,
    frameCardR
  )
  ctx.fillStyle = "#0a3a20"
  ctx.fill()
  ctx.restore()

  ctx.drawImage(cardCanvas, frameCardX, frameCardY, frameCardW, frameCardH)

  // Bottom domain (above IG Story bottom safe zone)
  const bottomY = frameCardY + frameCardH + 52
  const domain = site.url.replace(/^https?:\/\//, "")
  ctx.save()
  ctx.textAlign = "center"
  ctx.textBaseline = "top"
  ctx.font = `500 24px ${fonts.mono}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.68)"
  ctx.fillText(domain, centerX, bottomY)
  ctx.restore()
}

export async function downloadEventTicketImage(
  ticket: TicketWithEvent,
  memberName: string
): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready
  }

  const fonts = getFontFamilies()
  const logoSrc = typeof logoDark === "string" ? logoDark : logoDark.src
  const logoImg = await loadImage(logoSrc)

  const cardCanvas = renderVerticalTicketCardCanvas(
    ticket,
    memberName,
    logoImg,
    fonts
  )

  const storyCanvas = document.createElement("canvas")
  storyCanvas.width = STORY_WIDTH
  storyCanvas.height = STORY_HEIGHT

  const storyCtx = storyCanvas.getContext("2d")
  if (!storyCtx) {
    throw new Error("Canvas 2D context is not available")
  }

  drawStoryFrame(storyCtx, cardCanvas, logoImg, fonts)

  const blob = await new Promise<Blob | null>((resolve) =>
    storyCanvas.toBlob(resolve, "image/png")
  )
  if (!blob) {
    throw new Error("Failed to generate PNG image")
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `tiket-${ticket.event.slug}-${ticket.ticketCode.toLowerCase()}.png`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
