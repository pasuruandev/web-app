import Link from "next/link"
import type { ComponentProps } from "react"
import { ArrowLeftIcon } from "@phosphor-icons/react"

export function ProfileBackLink({
  href,
  ...props
}: Pick<
  ComponentProps<typeof Link>,
  "href" | "aria-label" | "aria-disabled" | "tabIndex" | "onClick"
>) {
  return (
    <Link
      href={href}
      aria-label="Kembali ke Profil"
      {...props}
      className="chip inline-flex size-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-60"
    >
      <ArrowLeftIcon weight="bold" aria-hidden="true" className="size-5" />
    </Link>
  )
}
