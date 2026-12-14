"use client"

import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"

export interface NumberTickerProps extends React.ComponentPropsWithoutRef<"span"> {
  /** Target number to animate toward. */
  value: number
  /** Starting number before animation begins. */
  startValue?: number
  /** Count direction: "up" (startValue -> value) or "down" (value -> startValue). */
  direction?: "up" | "down"
  /** Delay before starting the animation, in seconds. */
  delay?: number
  /** Number of decimal places to display. */
  decimalPlaces?: number
  /** Total animation duration in milliseconds. */
  duration?: number
  /** Whether to include thousands grouping separators (false keeps years like 2017 ungrouped). */
  useGrouping?: boolean
}

/**
 * Animated number counter inspired by Magic UI's NumberTicker.
 * Uses IntersectionObserver + requestAnimationFrame with an ease-out curve
 * and respects `prefers-reduced-motion`.
 */
export function NumberTicker({
  value,
  startValue = 0,
  direction = "up",
  delay = 0,
  decimalPlaces = 0,
  duration = 1400,
  useGrouping = false,
  className,
  ...props
}: NumberTickerProps) {
  const from = direction === "down" ? value : startValue
  const to = direction === "down" ? startValue : value

  const ref = React.useRef<HTMLSpanElement>(null)
  const [displayValue, setDisplayValue] = React.useState(from)
  const [inView, setInView] = React.useState(false)

  const formatter = React.useMemo(
    () =>
      new Intl.NumberFormat("en-US", {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
        useGrouping,
      }),
    [decimalPlaces, useGrouping]
  )

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    if (!inView) return

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    if (reducedMotion || duration <= 0) {
      setDisplayValue(to)
      return
    }

    let rafId = 0
    let timeoutId = 0

    const startAnimation = () => {
      const startTime = performance.now()

      const tick = (now: number) => {
        const elapsed = now - startTime
        const progress = Math.min(elapsed / duration, 1)
        // Ease-out quartic for a smooth Magic UI spring-like deceleration
        const eased = 1 - Math.pow(1 - progress, 4)
        const current = from + (to - from) * eased

        setDisplayValue(current)

        if (progress < 1) {
          rafId = requestAnimationFrame(tick)
        } else {
          setDisplayValue(to)
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    if (delay > 0) {
      timeoutId = window.setTimeout(startAnimation, delay * 1000)
    } else {
      startAnimation()
    }

    return () => {
      window.clearTimeout(timeoutId)
      cancelAnimationFrame(rafId)
    }
  }, [inView, from, to, delay, duration])

  const formatted = formatter.format(
    Number(displayValue.toFixed(decimalPlaces))
  )

  return (
    <span
      ref={ref}
      aria-label={formatter.format(to)}
      className={cn("inline-block tabular-nums", className)}
      {...props}
    >
      {formatted}
    </span>
  )
}
