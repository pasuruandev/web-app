"use client"

import * as React from "react"
import { cn } from "@workspace/ui/lib/utils"

interface MeteorsProps {
  number?: number
  minDelay?: number
  maxDelay?: number
  minDuration?: number
  maxDuration?: number
  angle?: number
  className?: string
}

export function Meteors({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
  className,
}: MeteorsProps) {
  const [meteorStyles, setMeteorStyles] = React.useState<
    Array<React.CSSProperties>
  >([])

  React.useEffect(() => {
    const styles = Array.from({ length: number }, () => ({
      "--angle": `${-angle}deg`,
      top: "-5%",
      left: `calc(0% + ${Math.floor(Math.random() * 100)}vw)`,
      animationDelay: `${(Math.random() * (maxDelay - minDelay) + minDelay).toFixed(2)}s`,
      animationDuration: `${Math.floor(
        Math.random() * (maxDuration - minDuration) + minDuration
      )}s`,
    })) as Array<React.CSSProperties>
    setMeteorStyles(styles)
  }, [number, minDelay, maxDelay, minDuration, maxDuration, angle])

  return (
    <>
      {meteorStyles.map((style, idx) => (
        <span
          key={idx}
          style={style}
          className={cn(
            "animate-meteor pointer-events-none absolute size-0.5 rotate-[var(--angle)] rounded-full bg-emerald-200/90 shadow-[0_0_0_1px_#ffffff18]",
            className
          )}
        >
          <div className="pointer-events-none absolute top-1/2 -z-10 h-px w-[50px] -translate-y-1/2 bg-gradient-to-r from-emerald-200/80 to-transparent" />
        </span>
      ))}
    </>
  )
}
