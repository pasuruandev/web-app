"use client"
import Link from "next/link"
import { EyeIcon } from "@phosphor-icons/react"
import { useMember } from "./member-session-provider"

export function PublicProfileLink() {
  const username = useMember().profile?.username
  if (!username) return null
  return (
    <Link
      href={`/profile/${username}`}
      className="glass inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px"
    >
      <EyeIcon weight="bold" aria-hidden="true" className="size-4" />
      Lihat Public Profile
    </Link>
  )
}
