import { cn } from "@workspace/ui/lib/utils"

/**
 * Rounded pills for tab bars and filter rows.
 *
 * - `PillTabs`: a segmented tab bar (`role="tablist"`), one pill active.
 * - `PillGroup` + `Pill`: a row of toggle filters (`aria-pressed`).
 *
 * The active pill is the same green as the primary button, from the
 * `--brand-green-fill-*` tokens, so it is deeper in dark mode. `size` sets
 * the padding, text and count badge together.
 */

const pillSizes = {
  sm: {
    pill: "px-3 py-1.5 text-xs",
    count: "ml-1 px-1.5 py-px text-[0.65rem]",
    track: "p-0.5",
  },
  md: {
    pill: "px-4 py-2 text-sm",
    count: "ml-1.5 px-1.5 py-0.5 text-xs",
    track: "p-1",
  },
  lg: {
    pill: "px-5 py-2.5 text-base",
    count: "ml-2 px-2 py-0.5 text-sm",
    track: "p-1.5",
  },
} as const

export type PillSize = keyof typeof pillSizes

/**
 * `tab`: idle pills sit bare inside the glass track of `PillTabs`.
 * `chip`: idle pills carry their own frosted chip background, for rows of
 * filters that float on the page.
 */
type PillTone = "tab" | "chip"

const pillIdle: Record<PillTone, string> = {
  tab: "text-foreground/70 hover:text-foreground",
  chip: "chip text-foreground/75 hover:text-foreground",
}

const pillActive =
  "bg-[image:linear-gradient(100deg,var(--brand-green-fill-start),var(--brand-green-fill-end))] text-white shadow-[0_2px_8px_-2px_rgb(21_128_61/0.45)]"

export function Pill({
  active = false,
  tone = "chip",
  size = "md",
  count,
  type = "button",
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & {
  active?: boolean
  tone?: PillTone
  size?: PillSize
  /** Small number badge after the label. */
  count?: number
}) {
  const s = pillSizes[size]
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center rounded-full font-semibold transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        s.pill,
        active
          ? cn(
              pillActive,
              // `.chip` has a 1px border. Keep it, so the pill does not
              // change size when it becomes active.
              tone === "chip" && "border border-transparent"
            )
          : pillIdle[tone],
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined ? (
        <span
          className={cn(
            "rounded-full",
            s.count,
            active ? "bg-white/20" : "bg-[var(--glass-hairline)]"
          )}
        >
          {count}
        </span>
      ) : null}
    </button>
  )
}

/** Wrapping row of `Pill` filters. Give it a `label` for screen readers. */
export function PillGroup({
  label,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "aria-label"> & { label: string }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    />
  )
}

/** Segmented tab bar. Controlled: pass `value` and `onValueChange`. */
export function PillTabs<T extends string>({
  tabs,
  value,
  onValueChange,
  label,
  size = "md",
  className,
}: {
  tabs: readonly { id: T; label: string; count?: number }[]
  value: T
  onValueChange: (id: T) => void
  /** Accessible name of the tab bar. */
  label: string
  size?: PillSize
  className?: string
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "glass inline-flex w-fit gap-1 rounded-full",
        pillSizes[size].track,
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === value
        return (
          <Pill
            key={tab.id}
            role="tab"
            aria-selected={active}
            tone="tab"
            size={size}
            active={active}
            count={tab.count}
            onClick={() => onValueChange(tab.id)}
          >
            {tab.label}
          </Pill>
        )
      })}
    </div>
  )
}
