import type * as React from "react"
import { cn } from "@workspace/ui/lib/utils"

/**
 * Zero-library staggered blur-up character animation.
 * Splits `segments` into characters and reveals each with a CSS animation delay.
 */
export function TextAnimate({
  segments,
  delayStepMs = 45,
  initialDelayMs = 80,
  className,
}: {
  segments: ReadonlyArray<{ text: string; className?: string }>
  delayStepMs?: number
  initialDelayMs?: number
  className?: string
}) {
  const fullText = segments.map((s) => s.text).join("")
  let charIndex = 0

  return (
    <span
      aria-label={fullText}
      className={cn("inline-flex whitespace-nowrap", className)}
    >
      {segments.map((segment, segIdx) => (
        <span
          key={segIdx}
          aria-hidden="true"
          className={cn("inline-flex", segment.className)}
        >
          {Array.from(segment.text).map((char) => {
            const delay = initialDelayMs + charIndex * delayStepMs
            charIndex++
            return (
              <span
                key={charIndex}
                style={{ animationDelay: `${delay}ms` }}
                className="animate-text-char"
              >
                {char === " " ? "\u00A0" : char}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
