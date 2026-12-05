"use client"

import { CircleNotchIcon } from "@phosphor-icons/react"

import { MemberSidebar } from "./member-sidebar"
import { useMemberSession } from "./member-session-provider"

/** Shown full-viewport while the session loads, before the sidebar exists. */
function MemberAreaLoading() {
  return (
    <div className="flex min-h-svh items-center justify-center gap-2 text-muted-foreground">
      <CircleNotchIcon
        weight="bold"
        aria-hidden="true"
        className="size-5 animate-spin motion-reduce:animate-none"
      />
      <span>Memuat…</span>
    </div>
  )
}

/**
 * Chrome around every member page: ambient background, skip link, sidebar
 * and the content area. Waits for `MemberSessionProvider` to resolve before
 * rendering any of it, since the sidebar needs the signed-in member's name
 * and email. An unauthenticated visitor never reaches this far: the
 * provider sends them to sign-in itself.
 */
export function MemberShell({ children }: { children: React.ReactNode }) {
  const session = useMemberSession()

  if (session.status === "loading") {
    return <MemberAreaLoading />
  }

  const { name, email, image } = session.member

  return (
    <div className="landing relative min-h-svh bg-background text-foreground">
      {/* Same green gradient + grain background as the public site */}
      <div aria-hidden="true" className="aurora" />
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Langsung ke konten
      </a>
      <div className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-col gap-4 p-3 sm:p-4 lg:flex-row lg:gap-6 lg:p-6">
        <MemberSidebar member={{ name, email, image }} />
        <main id="konten" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}
