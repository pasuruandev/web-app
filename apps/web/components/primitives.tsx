import Image from "next/image"
import Link from "next/link"
import { cn } from "@workspace/ui/lib/utils"

import logoDark from "@/assets/pasuruandev/logo/logo-dark.svg"
import logoLight from "@/assets/pasuruandev/logo/logo-light.svg"

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

export function Container({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Brand                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Official PasuruanDev logo (mark + wordmark).
 * `tone="default"` switches automatically between light and dark mode;
 * `tone="light"` always uses the white-wordmark variant for dark or saturated
 * backgrounds.
 */
export function Logo({
  className,
  markClassName,
  tone = "default",
}: {
  className?: string
  markClassName?: string
  tone?: "default" | "light"
}) {
  const imgClass = cn("h-7 w-auto", markClassName)

  if (tone === "light") {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Image src={logoDark} alt="PasuruanDev" className={imgClass} />
      </span>
    )
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      <Image
        src={logoLight}
        alt="PasuruanDev"
        className={cn(imgClass, "dark:hidden")}
      />
      <Image
        src={logoDark}
        alt="PasuruanDev"
        className={cn(imgClass, "hidden dark:block")}
      />
    </span>
  )
}

/**
 * Text-only Pasuruandev wordmark matching the official logo typography
 * (`Pasuruan` in the parent's heavy weight, lowercase `dev` in regular weight).
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("whitespace-nowrap", className)}>
      Pasuruan<span className="font-normal">dev</span>
    </span>
  )
}

/** Subtle watermark of the Pasuruandev emblem for cards and covers. */
export function BrandWatermark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 737 858"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none", className)}
    >
      <path
        d="M0 360.768L178.975 257.454L357.935 360.768L178.975 464.104V857.971L0 754.638V360.768Z"
        fill="black"
        fillOpacity="0.08"
      />
      <path
        d="M304.812 526.097L736.937 257.454V464.104L304.812 732.747V526.097Z"
        fill="black"
        fillOpacity="0.08"
      />
      <path
        d="M304.812 0L736.937 257.456V464.107L304.812 206.65V0Z"
        fill="black"
        fillOpacity="0.08"
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Text helpers                                                               */
/* -------------------------------------------------------------------------- */

/** Clean eyebrow label with a vertical gradient accent bar and bottom hairline (no background). */
export function Eyebrow({
  children,
  className,
  animated = false,
}: {
  children: React.ReactNode
  className?: string
  animated?: boolean
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-2.5 border-b border-[var(--glass-hairline)] pb-1.5 text-xs font-bold tracking-[0.12em] text-foreground/85 uppercase",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-3.5 w-[3px] shrink-0 rounded-full bg-gradient-to-b from-[var(--brand-green)] to-[var(--brand-orange-strong)]",
          animated && "animate-pulse"
        )}
      />
      <span>{children}</span>
    </span>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  align = "left",
  className,
}: {
  eyebrow: string
  title: React.ReactNode
  description?: string
  id: string
  align?: "left" | "center"
  className?: string
}) {
  return (
    <div
      data-reveal
      className={cn(
        "flex max-w-2xl flex-col gap-4",
        align === "center" && "mx-auto items-center text-center",
        className
      )}
    >
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2
        id={id}
        className="text-3xl leading-[1.1] font-extrabold sm:text-4xl lg:text-[2.75rem]"
      >
        {title}
      </h2>
      {description ? (
        <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Surfaces                                                                   */
/* -------------------------------------------------------------------------- */

export function GlassCard({
  className,
  strong = false,
  ...props
}: React.ComponentProps<"div"> & { strong?: boolean }) {
  return (
    <div
      className={cn(strong ? "glass-strong" : "glass", "rounded-lg", className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Actions                                                                    */
/* -------------------------------------------------------------------------- */

const ctaBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0"

const ctaSizes = {
  md: "h-11 px-5",
  lg: "h-12 px-6 text-[0.95rem]",
} as const

type CtaSize = keyof typeof ctaSizes

/**
 * Class names of the solid green primary action. Uses `--brand-green-fill-*`
 * tokens so white text keeps >= 5:1 contrast in both light and dark mode.
 */
export function buttonPrimaryClass({
  size = "md",
  className,
}: { size?: CtaSize; className?: string } = {}) {
  return cn(
    ctaBase,
    ctaSizes[size],
    "bg-[var(--brand-green-fill-start)] text-white shadow-[inset_0_1px_0_0_rgb(255_255_255/0.22),0_1px_2px_0_rgb(0_0_0/0.14),0_2px_6px_-1px_rgb(21_128_61/0.28)] hover:bg-[var(--brand-green-fill-end)] hover:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.28),0_2px_4px_0_rgb(0_0_0/0.14),0_4px_10px_-2px_rgb(21_128_61/0.32)] active:translate-y-px active:scale-[0.97] active:shadow-[inset_0_2px_4px_0_rgb(0_0_0/0.22)]",
    className
  )
}

/** Solid green primary action with a soft brand glow. Renders a plain `<a>`. */
export function ButtonPrimary({
  className,
  size = "md",
  ...props
}: React.ComponentProps<"a"> & { size?: CtaSize }) {
  return <a className={buttonPrimaryClass({ size, className })} {...props} />
}

/**
 * Same look as `ButtonPrimary`, as a real `<button>` (form submit, in-page
 * action). `type` defaults to "button", so a submit has to ask for it.
 */
export function ButtonPrimaryButton({
  className,
  size = "md",
  type = "button",
  ...props
}: React.ComponentProps<"button"> & { size?: CtaSize }) {
  return (
    <button
      type={type}
      className={buttonPrimaryClass({ size, className })}
      {...props}
    />
  )
}

/** Same look as `ButtonPrimary`, for in-app navigation with `next/link`. */
export function ButtonPrimaryLink({
  className,
  size = "md",
  ...props
}: React.ComponentProps<typeof Link> & { size?: CtaSize }) {
  return <Link className={buttonPrimaryClass({ size, className })} {...props} />
}

/** Frosted-glass secondary action. */
export function ButtonGlass({
  className,
  size = "md",
  ...props
}: React.ComponentProps<"a"> & { size?: keyof typeof ctaSizes }) {
  return (
    <a
      className={cn(
        ctaBase,
        ctaSizes[size],
        "glass text-foreground hover:bg-[var(--glass-bg-strong)] active:translate-y-px active:scale-[0.97]",
        className
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Decorative icon frame                                                      */
/* -------------------------------------------------------------------------- */

/** Rounded icon tile with a subtle green->orange tint. */
export function IconTile({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-12 shrink-0 items-center justify-center rounded-md border border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_82%),color-mix(in_oklch,var(--brand-orange),transparent_84%))] text-[var(--brand-green-ink)]",
        className
      )}
    >
      {children}
    </span>
  )
}
