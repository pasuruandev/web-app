"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { MoonStarsIcon, SunIcon } from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

/**
 * Round icon button that switches between light and dark mode. It shows the
 * mode you will get: a sun in dark mode, a moon in light mode.
 *
 * The icons swap with the `dark:` variant, which next-themes sets on <html>
 * before React hydrates. The button needs no state to pick the right icon, so
 * there is no flash. Only the label waits for `resolvedTheme`, which is
 * unknown on the server.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])

  const isDark = mounted && resolvedTheme === "dark"
  const label = !mounted
    ? "Ganti mode tampilan"
    : isDark
      ? "Ganti ke mode terang"
      : "Ganti ke mode gelap"

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={cn(
        "chip inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      <MoonStarsIcon
        weight="bold"
        aria-hidden="true"
        className="size-5 dark:hidden"
      />
      <SunIcon
        weight="bold"
        aria-hidden="true"
        className="hidden size-5 dark:block"
      />
    </button>
  )
}
