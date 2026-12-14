"use client"

import logoDark from "@/assets/pasuruandev/logo/logo-dark.svg"
import { site } from "@/app/_data/content"
import type { Member } from "@/lib/dal"
import { formatMonthYear } from "@/lib/format"

const STORY_WIDTH = 1080
const STORY_HEIGHT = 1920

const CARD_WIDTH = 1280
const CARD_HEIGHT = Math.round(CARD_WIDTH / 1.586) // 807px
const CQW = CARD_WIDTH / 100 // 12.8px per cqw
const CARD_RADIUS = Math.round(CARD_WIDTH * 0.03667) // matches rounded-[1.1rem] on max-w-[30rem]

const BRAND_WATERMARK_PATHS = [
  "M0 360.768L178.975 257.454L357.935 360.768L178.975 464.104V857.971L0 754.638V360.768Z",
  "M304.812 526.097L736.937 257.454V464.104L304.812 732.747V526.097Z",
  "M304.812 0L736.937 257.456V464.107L304.812 206.65V0Z",
]

export type CardSide = "front" | "back"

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
  direction: "to-bottom-right" | "to-bottom-left" | "uniform"
) {
  ctx.save()
  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      let mask = 1
      if (direction !== "uniform") {
        const nx = x / width
        const ny = y / height
        const progress =
          direction === "to-bottom-right" ? (nx + ny) / 2 : (1 - nx + ny) / 2
        mask = Math.max(0, 1 - progress / 0.75)
      }
      if (mask <= 0) continue

      ctx.fillStyle = `rgba(255, 255, 255, ${maxAlpha * mask})`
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
  fillStyle = "rgba(0, 0, 0, 0.08)",
  opacity = 1
) {
  const scale = width / 737
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.fillStyle = fillStyle
  for (const d of BRAND_WATERMARK_PATHS) {
    ctx.fill(new Path2D(d))
  }
  ctx.restore()
}

function drawStarIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerRadius: number
) {
  const innerRadius = outerRadius * 0.45
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const px = cx + Math.cos(angle) * r
    const py = cy + Math.sin(angle) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fill()
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  startX: number,
  y: number,
  letterSpacing: number
) {
  let cursorX = startX
  for (const char of text) {
    ctx.fillText(char, cursorX, y)
    cursorX += ctx.measureText(char).width + letterSpacing
  }
}

function drawMentorPill(
  ctx: CanvasRenderingContext2D,
  rightX: number,
  topY: number,
  fontSans: string,
  fontSizeCqw: number,
  pxCqw: number,
  pyCqw: number,
  trackingEm: number
) {
  const fontSize = fontSizeCqw * CQW
  const padX = pxCqw * CQW
  const padY = pyCqw * CQW
  const starSize = (fontSizeCqw + 0.4) * CQW
  const gap = 1.2 * CQW
  const label = "MENTOR"

  ctx.save()
  ctx.font = `700 ${fontSize}px ${fontSans}`
  const letterSpacing = fontSize * trackingEm
  const textWidth =
    ctx.measureText(label).width + letterSpacing * (label.length - 1)
  const pillW = padX * 2 + starSize + gap + textWidth
  const pillH = padY * 2 + fontSize
  const pillX = rightX - pillW

  const grad = createAngleGradient(ctx, 135, pillW, pillH)
  grad.addColorStop(0, "#f59e0b")
  grad.addColorStop(1, "#ea580c")

  ctx.save()
  ctx.translate(pillX, topY)
  traceRoundedRect(ctx, 0, 0, pillW, pillH, pillH / 2)
  ctx.fillStyle = grad
  ctx.fill()

  ctx.fillStyle = "#ffffff"
  drawStarIcon(ctx, padX + starSize / 2, pillH / 2, starSize / 2)

  ctx.textBaseline = "middle"
  ctx.textAlign = "left"
  drawTrackedText(
    ctx,
    label,
    padX + starSize + gap,
    pillH / 2 + 1,
    letterSpacing
  )
  ctx.restore()
  ctx.restore()
}

function truncateText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let end = text.length
  while (
    end > 0 &&
    ctx.measureText(`${text.slice(0, end)}…`).width > maxWidth
  ) {
    end--
  }
  return `${text.slice(0, end)}…`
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

  for (let i = 0; i < words.length; i++) {
    const word = words[i]!
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      if (current) {
        lines.push(current)
        if (lines.length === maxLines) {
          const remaining = [word, ...words.slice(i + 1)].join(" ")
          lines[maxLines - 1] = truncateText(
            ctx,
            `${lines[maxLines - 1]} ${remaining}`,
            maxWidth
          )
          return lines
        }
        current = word
      } else {
        lines.push(truncateText(ctx, word, maxWidth))
        if (lines.length === maxLines) return lines
        current = ""
      }
    }
  }
  if (current) lines.push(current)
  return lines.slice(0, maxLines)
}

function drawFrontFace(
  ctx: CanvasRenderingContext2D,
  member: Member,
  logoImg: HTMLImageElement | null,
  fonts: { sans: string; mono: string }
) {
  const joinedYear = member.joinedAt.slice(0, 4)
  const badge = `Sejak ${joinedYear}`

  const baseGrad = createAngleGradient(ctx, 145, CARD_WIDTH, CARD_HEIGHT)
  baseGrad.addColorStop(0, "#0a3a20")
  baseGrad.addColorStop(0.55, "#14632f")
  baseGrad.addColorStop(1, "#2f7d2a")
  ctx.fillStyle = baseGrad
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  const orangeGlow = ctx.createRadialGradient(
    CARD_WIDTH,
    CARD_HEIGHT,
    0,
    CARD_WIDTH,
    CARD_HEIGHT,
    CARD_WIDTH * 0.56
  )
  orangeGlow.addColorStop(0, "rgba(249, 115, 22, 0.75)")
  orangeGlow.addColorStop(1, "rgba(249, 115, 22, 0)")
  ctx.fillStyle = orangeGlow
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  const limeGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, CARD_WIDTH * 0.48)
  limeGlow.addColorStop(0, "rgba(190, 242, 100, 0.28)")
  limeGlow.addColorStop(1, "rgba(190, 242, 100, 0)")
  ctx.fillStyle = limeGlow
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  drawDotGrid(
    ctx,
    CARD_WIDTH,
    CARD_HEIGHT,
    5 * CQW,
    1.6,
    0.22,
    "to-bottom-right"
  )

  const wmWidth = 58 * CQW
  const wmHeight = wmWidth * (858 / 737)
  drawBrandWatermark(
    ctx,
    CARD_WIDTH + 10 * CQW - wmWidth,
    CARD_HEIGHT + 16 * CQW - wmHeight,
    wmWidth
  )

  const gloss = createAngleGradient(ctx, 115, CARD_WIDTH, CARD_HEIGHT)
  gloss.addColorStop(0, "rgba(255, 255, 255, 0.1)")
  gloss.addColorStop(0.42, "rgba(255, 255, 255, 0)")
  ctx.fillStyle = gloss
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  const pad = 6.5 * CQW

  if (logoImg) {
    const logoH = 8 * CQW
    const logoW = logoH * (logoImg.naturalWidth / logoImg.naturalHeight || 5.01)
    ctx.drawImage(logoImg, pad, pad, logoW, logoH)
  }

  if (member.isMentor) {
    drawMentorPill(ctx, CARD_WIDTH - pad, pad, fonts.sans, 2.8, 2.8, 1.1, 0.18)
  } else {
    const fontSize = 3 * CQW
    const label = "MEMBER"
    ctx.save()
    ctx.font = `600 ${fontSize}px ${fonts.sans}`
    const letterSpacing = fontSize * 0.32
    const totalW =
      ctx.measureText(label).width + letterSpacing * (label.length - 1)
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)"
    ctx.textBaseline = "top"
    drawTrackedText(
      ctx,
      label,
      CARD_WIDTH - pad - totalW,
      pad + 0.8 * CQW,
      letterSpacing
    )
    ctx.restore()
  }

  const badgeFontSize = 3 * CQW
  ctx.save()
  ctx.font = `600 ${badgeFontSize}px ${fonts.sans}`
  const badgePadX = 3 * CQW
  const badgePadY = 1.4 * CQW
  const badgeTextW = ctx.measureText(badge).width
  const badgeW = badgePadX * 2 + badgeTextW
  const badgeH = badgePadY * 2 + badgeFontSize
  const badgeX = CARD_WIDTH - pad - badgeW
  const badgeY = CARD_HEIGHT - pad - badgeH

  traceRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2)
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)"
  ctx.fill()

  ctx.fillStyle = "#ffffff"
  ctx.textBaseline = "middle"
  ctx.textAlign = "center"
  ctx.fillText(badge, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1)
  ctx.restore()

  const maxTextW = badgeX - pad - 3 * CQW
  const taglineFontSize = 3.1 * CQW
  const taglineY = CARD_HEIGHT - pad

  ctx.save()
  ctx.font = `400 ${taglineFontSize}px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)"
  ctx.textBaseline = "bottom"
  ctx.textAlign = "left"
  ctx.fillText(truncateText(ctx, site.tagline, maxTextW), pad, taglineY)

  const nameFontSize = 6.4 * CQW
  ctx.font = `700 ${nameFontSize}px ${fonts.sans}`
  const nameLines = wrapLines(ctx, member.name, maxTextW, 2)
  const lineHeight = nameFontSize * 1.05
  const nameBottomY = taglineY - taglineFontSize - 1.6 * CQW

  ctx.fillStyle = "#ffffff"
  ctx.textBaseline = "bottom"
  for (let i = 0; i < nameLines.length; i++) {
    const lineIndexFromBottom = nameLines.length - 1 - i
    ctx.fillText(
      nameLines[i]!,
      pad,
      nameBottomY - lineIndexFromBottom * lineHeight
    )
  }
  ctx.restore()
}

function drawBackFace(
  ctx: CanvasRenderingContext2D,
  member: Member,
  logoImg: HTMLImageElement | null,
  fonts: { sans: string; mono: string }
) {
  const joinedYear = member.joinedAt.slice(0, 4)
  const shortCode = `PSDV-${joinedYear}-${member.id.slice(-6).toUpperCase()}`
  const domicile =
    [member.profile?.regency, member.profile?.province]
      .filter(Boolean)
      .join(", ") || null

  const baseGrad = createAngleGradient(ctx, 145, CARD_WIDTH, CARD_HEIGHT)
  baseGrad.addColorStop(0, "#072c18")
  baseGrad.addColorStop(0.55, "#105126")
  baseGrad.addColorStop(1, "#1f6324")
  ctx.fillStyle = baseGrad
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  const orangeGlow = ctx.createRadialGradient(
    0,
    CARD_HEIGHT,
    0,
    0,
    CARD_HEIGHT,
    CARD_WIDTH * 0.54
  )
  orangeGlow.addColorStop(0, "rgba(249, 115, 22, 0.5)")
  orangeGlow.addColorStop(1, "rgba(249, 115, 22, 0)")
  ctx.fillStyle = orangeGlow
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  const limeGlow = ctx.createRadialGradient(
    CARD_WIDTH,
    0,
    0,
    CARD_WIDTH,
    0,
    CARD_WIDTH * 0.48
  )
  limeGlow.addColorStop(0, "rgba(190, 242, 100, 0.22)")
  limeGlow.addColorStop(1, "rgba(190, 242, 100, 0)")
  ctx.fillStyle = limeGlow
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  drawDotGrid(
    ctx,
    CARD_WIDTH,
    CARD_HEIGHT,
    5 * CQW,
    1.6,
    0.18,
    "to-bottom-left"
  )

  const wmWidth = 54 * CQW
  const wmHeight = wmWidth * (858 / 737)
  drawBrandWatermark(
    ctx,
    -10 * CQW,
    CARD_HEIGHT + 16 * CQW - wmHeight,
    wmWidth,
    "rgba(0, 0, 0, 0.08)",
    0.6
  )

  const stripTop = 4.5 * CQW
  const stripH = 8.5 * CQW
  const stripGrad = ctx.createLinearGradient(0, 0, CARD_WIDTH, 0)
  stripGrad.addColorStop(0, "rgba(0, 0, 0, 0.55)")
  stripGrad.addColorStop(0.5, "rgba(0, 0, 0, 0.35)")
  stripGrad.addColorStop(1, "rgba(0, 0, 0, 0.55)")
  ctx.fillStyle = stripGrad
  ctx.fillRect(0, stripTop, CARD_WIDTH, stripH)

  const padX = 6.5 * CQW
  const contentTop = stripTop + stripH + 3.5 * CQW
  const padBottom = 5.5 * CQW

  if (member.isMentor) {
    drawMentorPill(
      ctx,
      CARD_WIDTH - padX,
      contentTop,
      fonts.sans,
      2.6,
      2.6,
      1.0,
      0.16
    )
  } else {
    const fontSize = 2.6 * CQW
    const padPillX = 2.6 * CQW
    const padPillY = 1.0 * CQW
    const label = "MEMBER"
    ctx.save()
    ctx.font = `600 ${fontSize}px ${fonts.sans}`
    const letterSpacing = fontSize * 0.16
    const textW =
      ctx.measureText(label).width + letterSpacing * (label.length - 1)
    const pillW = padPillX * 2 + textW
    const pillH = padPillY * 2 + fontSize
    const pillX = CARD_WIDTH - padX - pillW

    traceRoundedRect(ctx, pillX, contentTop, pillW, pillH, pillH / 2)
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
    ctx.fill()
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)"
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.fillStyle = "rgba(255, 255, 255, 0.9)"
    ctx.textBaseline = "middle"
    drawTrackedText(
      ctx,
      label,
      pillX + padPillX,
      contentTop + pillH / 2 + 1,
      letterSpacing
    )
    ctx.restore()
  }

  const maxNameW = CARD_WIDTH - padX * 2 - 18 * CQW
  const nameSize = 4.8 * CQW
  ctx.save()
  ctx.font = `700 ${nameSize}px ${fonts.sans}`
  ctx.fillStyle = "#ffffff"
  ctx.textBaseline = "top"
  ctx.fillText(truncateText(ctx, member.name, maxNameW), padX, contentTop)

  if (member.profile?.username) {
    const userSize = 3 * CQW
    ctx.font = `400 ${userSize}px ${fonts.mono}`
    ctx.fillStyle = "rgba(217, 249, 157, 0.9)"
    ctx.fillText(
      truncateText(ctx, `@${member.profile.username}`, maxNameW),
      padX,
      contentTop + nameSize * 1.2 + 0.8 * CQW
    )
  }
  ctx.restore()

  const footerLogoH = 5.5 * CQW
  const footerLineY = CARD_HEIGHT - padBottom - footerLogoH - 2.5 * CQW

  ctx.save()
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)"
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(padX, footerLineY)
  ctx.lineTo(CARD_WIDTH - padX, footerLineY)
  ctx.stroke()

  if (logoImg) {
    const logoW =
      footerLogoH * (logoImg.naturalWidth / logoImg.naturalHeight || 5.01)
    ctx.drawImage(
      logoImg,
      padX,
      CARD_HEIGHT - padBottom - footerLogoH,
      logoW,
      footerLogoH
    )
  }

  const urlText = site.url.replace(/^https?:\/\//, "")
  const urlSize = 2.6 * CQW
  ctx.font = `400 ${urlSize}px ${fonts.mono}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.7)"
  ctx.textBaseline = "middle"
  ctx.textAlign = "right"
  ctx.fillText(
    urlText,
    CARD_WIDTH - padX,
    CARD_HEIGHT - padBottom - footerLogoH / 2
  )
  ctx.restore()

  const metaSize = 2.9 * CQW
  const metaLabelY =
    contentTop + (footerLineY - contentTop) * 0.52 - metaSize * 1.15
  const metaValY = metaLabelY + metaSize * 1.35
  const col2X = padX + (CARD_WIDTH - padX * 2 + 4 * CQW) / 2
  const colMaxW = (CARD_WIDTH - padX * 2 - 4 * CQW) / 2

  ctx.save()
  ctx.textBaseline = "top"
  ctx.textAlign = "left"

  ctx.font = `400 ${metaSize}px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)"
  ctx.fillText("Bergabung Sejak", padX, metaLabelY)
  ctx.fillText(domicile ? "Domisili" : "ID Anggota", col2X, metaLabelY)

  ctx.font = `600 ${metaSize}px ${fonts.sans}`
  ctx.fillStyle = "#ffffff"
  ctx.fillText(
    truncateText(ctx, formatMonthYear(member.joinedAt), colMaxW),
    padX,
    metaValY
  )
  ctx.fillText(
    truncateText(ctx, domicile ?? shortCode, colMaxW),
    col2X,
    metaValY
  )
  ctx.restore()
}

function renderCardCanvas(
  member: Member,
  side: CardSide,
  logoImg: HTMLImageElement | null,
  fonts: { sans: string; mono: string }
): HTMLCanvasElement {
  const cardCanvas = document.createElement("canvas")
  cardCanvas.width = CARD_WIDTH
  cardCanvas.height = CARD_HEIGHT

  const ctx = cardCanvas.getContext("2d")
  if (!ctx) {
    throw new Error("Canvas 2D context is not available")
  }

  ctx.save()
  traceRoundedRect(ctx, 0, 0, CARD_WIDTH, CARD_HEIGHT, CARD_RADIUS)
  ctx.clip()

  if (side === "back") {
    drawBackFace(ctx, member, logoImg, fonts)
  } else {
    drawFrontFace(ctx, member, logoImg, fonts)
  }
  ctx.restore()

  ctx.save()
  traceRoundedRect(ctx, 1, 1, CARD_WIDTH - 2, CARD_HEIGHT - 2, CARD_RADIUS - 1)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)"
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.restore()

  return cardCanvas
}

function drawStoryBackdrop(ctx: CanvasRenderingContext2D) {
  // Deep emerald background matching PasuruanDev dark identity
  const bg = createAngleGradient(ctx, 160, STORY_WIDTH, STORY_HEIGHT)
  bg.addColorStop(0, "#04180d")
  bg.addColorStop(0.45, "#072c18")
  bg.addColorStop(0.75, "#0b3d22")
  bg.addColorStop(1, "#051d10")
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  // Top-left lime ambient glow
  const limeGlow = ctx.createRadialGradient(
    STORY_WIDTH * 0.12,
    STORY_HEIGHT * 0.1,
    0,
    STORY_WIDTH * 0.12,
    STORY_HEIGHT * 0.1,
    STORY_WIDTH * 0.85
  )
  limeGlow.addColorStop(0, "rgba(190, 242, 100, 0.16)")
  limeGlow.addColorStop(1, "rgba(190, 242, 100, 0)")
  ctx.fillStyle = limeGlow
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  // Center-right warm orange glow behind the card
  const orangeGlow = ctx.createRadialGradient(
    STORY_WIDTH * 0.88,
    STORY_HEIGHT * 0.56,
    0,
    STORY_WIDTH * 0.88,
    STORY_HEIGHT * 0.56,
    STORY_WIDTH * 0.85
  )
  orangeGlow.addColorStop(0, "rgba(249, 115, 22, 0.22)")
  orangeGlow.addColorStop(1, "rgba(249, 115, 22, 0)")
  ctx.fillStyle = orangeGlow
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  // Bottom-left green ambient glow
  const bottomGlow = ctx.createRadialGradient(
    STORY_WIDTH * 0.15,
    STORY_HEIGHT * 0.9,
    0,
    STORY_WIDTH * 0.15,
    STORY_HEIGHT * 0.9,
    STORY_WIDTH * 0.75
  )
  bottomGlow.addColorStop(0, "rgba(34, 197, 94, 0.18)")
  bottomGlow.addColorStop(1, "rgba(34, 197, 94, 0)")
  ctx.fillStyle = bottomGlow
  ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT)

  // Subtle dot grid across the frame
  drawDotGrid(ctx, STORY_WIDTH, STORY_HEIGHT, 54, 1.4, 0.07, "uniform")

  // Subtle large brand watermark in bottom-right corner
  const wmWidth = 780
  const wmHeight = wmWidth * (858 / 737)
  drawBrandWatermark(
    ctx,
    STORY_WIDTH - wmWidth * 0.62,
    STORY_HEIGHT - wmHeight * 0.68,
    wmWidth,
    "rgba(255, 255, 255, 0.04)",
    1
  )
}

function drawRotatedStackedCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  angleDeg: number,
  colorStart: string,
  colorEnd: string
) {
  ctx.save()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate((angleDeg * Math.PI) / 180)
  ctx.globalAlpha = 0.85
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)"
  ctx.shadowBlur = 32
  ctx.shadowOffsetY = 16

  const grad = createAngleGradient(ctx, 135, w, h)
  grad.addColorStop(0, colorStart)
  grad.addColorStop(1, colorEnd)

  traceRoundedRect(ctx, -w / 2, -h / 2, w, h, radius)
  ctx.fillStyle = grad
  ctx.fill()
  ctx.restore()
}

function drawStoryFrame(
  ctx: CanvasRenderingContext2D,
  member: Member,
  cardCanvas: HTMLCanvasElement,
  logoImg: HTMLImageElement | null,
  fonts: { sans: string; mono: string }
) {
  drawStoryBackdrop(ctx)

  const centerX = STORY_WIDTH / 2

  // Top header block (respects Instagram Story top safe zone)
  let cursorY = 230

  if (logoImg) {
    const logoH = 58
    const logoW = logoH * (logoImg.naturalWidth / logoImg.naturalHeight || 5.01)
    ctx.drawImage(logoImg, centerX - logoW / 2, cursorY, logoW, logoH)
    cursorY += logoH + 54
  }

  // Eyebrow pill
  const eyebrowText = member.isMentor
    ? "KARTU MENTOR RESMI"
    : "KARTU MEMBER RESMI"
  ctx.save()
  ctx.font = `600 22px ${fonts.sans}`
  const letterSpacing = 22 * 0.18
  const eyebrowW =
    ctx.measureText(eyebrowText).width +
    letterSpacing * (eyebrowText.length - 1)
  const pillW = eyebrowW + 52
  const pillH = 48
  const pillX = centerX - pillW / 2

  traceRoundedRect(ctx, pillX, cursorY, pillW, pillH, pillH / 2)
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)"
  ctx.fill()
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)"
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = "rgba(217, 249, 157, 0.95)"
  ctx.textBaseline = "middle"
  drawTrackedText(
    ctx,
    eyebrowText,
    pillX + 26,
    cursorY + pillH / 2 + 1,
    letterSpacing
  )
  ctx.restore()
  cursorY += pillH + 44

  // Headline & tagline
  ctx.save()
  ctx.textAlign = "center"
  ctx.textBaseline = "top"
  ctx.font = `700 48px ${fonts.sans}`
  ctx.fillStyle = "#ffffff"
  ctx.fillText("Software Engineering Community", centerX, cursorY)
  cursorY += 62

  ctx.font = `400 28px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)"
  ctx.fillText(site.tagline, centerX, cursorY)
  ctx.restore()

  // Center: stacked decorative cards + main member card
  const frameCardW = 910
  const frameCardH = Math.round(frameCardW / 1.586) // 574px
  const frameCardX = (STORY_WIDTH - frameCardW) / 2
  const frameCardY = Math.round((STORY_HEIGHT - frameCardH) / 2) + 30
  const frameCardR = Math.round(frameCardW * 0.03667)

  drawRotatedStackedCard(
    ctx,
    frameCardX,
    frameCardY,
    frameCardW,
    frameCardH,
    frameCardR,
    -5.5,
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
    2.8,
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

  // Bottom section (above Instagram Story bottom safe zone)
  const bottomStartY = frameCardY + frameCardH + 150

  ctx.save()
  ctx.textAlign = "center"
  ctx.textBaseline = "top"

  if (member.profile?.username) {
    ctx.font = `500 30px ${fonts.mono}`
    ctx.fillStyle = "rgba(217, 249, 157, 0.95)"
    ctx.fillText(`@${member.profile.username}`, centerX, bottomStartY)
  }

  const joinedLabel = `Anggota sejak ${formatMonthYear(member.joinedAt)}`
  ctx.font = `500 26px ${fonts.sans}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)"
  ctx.fillText(
    joinedLabel,
    centerX,
    bottomStartY + (member.profile?.username ? 46 : 0)
  )

  // Subtle divider + site URL
  const dividerY = bottomStartY + (member.profile?.username ? 122 : 84)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)"
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(centerX - 180, dividerY)
  ctx.lineTo(centerX + 180, dividerY)
  ctx.stroke()

  const domain = site.url.replace(/^https?:\/\//, "")
  ctx.font = `400 24px ${fonts.mono}`
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)"
  ctx.fillText(domain, centerX, dividerY + 28)
  ctx.restore()
}

function buildDownloadFilename(member: Member, _side: CardSide): string {
  const rawSlug = (member.profile?.username || member.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  const slug = rawSlug || "pasuruandev"
  return `kartu-member-${slug}.png`
}

export async function downloadMemberCardImage(
  member: Member,
  side: CardSide
): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready
  }

  const fonts = getFontFamilies()
  const logoImg = await loadImage(logoDark.src)

  const cardCanvas = renderCardCanvas(member, side, logoImg, fonts)

  const storyCanvas = document.createElement("canvas")
  storyCanvas.width = STORY_WIDTH
  storyCanvas.height = STORY_HEIGHT

  const storyCtx = storyCanvas.getContext("2d")
  if (!storyCtx) {
    throw new Error("Canvas 2D context is not available")
  }

  drawStoryFrame(storyCtx, member, cardCanvas, logoImg, fonts)

  const blob = await new Promise<Blob | null>((resolve) =>
    storyCanvas.toBlob(resolve, "image/png")
  )
  if (!blob) {
    throw new Error("Failed to generate PNG image")
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = buildDownloadFilename(member, side)
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
