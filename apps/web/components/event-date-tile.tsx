import { cn } from "@workspace/ui/lib/utils"

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
]

/** Split an ISO date ("2026-12-05") without going through Date/timezones. */
export function dateParts(iso: string) {
  const [year, month, day] = iso.split("-")
  return {
    year: year ?? "",
    day: String(Number(day)),
    month: MONTHS[Number(month) - 1] ?? "",
  }
}

const sizes = {
  md: {
    box: "size-[4.5rem] gap-0.5",
    month: "text-[0.7rem]",
    day: "text-3xl",
  },
  lg: {
    box: "size-28 gap-1",
    month: "text-sm",
    day: "text-5xl",
  },
} as const

/** Decorative month/day tile. The real date is always rendered as text nearby. */
export function EventDateTile({
  date,
  size = "md",
  className,
}: {
  date: string
  size?: keyof typeof sizes
  className?: string
}) {
  const { day, month } = dateParts(date)
  const s = sizes[size]

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 flex-col items-center justify-center rounded-md border border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_80%),color-mix(in_oklch,var(--brand-orange),transparent_82%))]",
        s.box,
        className
      )}
    >
      <span
        className={cn(
          "leading-none font-bold tracking-widest text-[var(--brand-orange-ink)] uppercase",
          s.month
        )}
      >
        {month}
      </span>
      <span
        className={cn("leading-none font-extrabold text-foreground", s.day)}
      >
        {day}
      </span>
    </span>
  )
}
