"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon, ListIcon, XIcon } from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { site, type NavItem } from "@/app/_data/content"
import { authClient } from "@/lib/auth-client"
import { MemberAvatar } from "@/components/member-avatar"
import { ThemeToggle } from "@/components/theme-toggle"
import { ButtonPrimary, Container, Logo } from "./primitives"

type SignedInUser = { name: string; image: string | null }

type NavSession =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "user"; user: SignedInUser }

/**
 * Who is looking at the navbar, read from the API in the browser so the
 * public pages stay statically rendered. It is "loading" until the API
 * answers, and the navbar shows neither the member button nor the join
 * button in that time, so a signed-in member never sees the join button
 * flash first. An error or an unreachable API counts as a guest.
 */
function useNavSession(): NavSession {
  const [session, setSession] = React.useState<NavSession>({
    status: "loading",
  })

  React.useEffect(() => {
    let active = true
    authClient
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setSession(
          data
            ? {
                status: "user",
                user: { name: data.user.name, image: data.user.image ?? null },
              }
            : { status: "guest" }
        )
      })
      .catch(() => {
        if (active) setSession({ status: "guest" })
      })
    return () => {
      active = false
    }
  }, [])

  return session
}

/** Item stagger for the mobile menu, in ms. */
const STAGGER_START = 70
const STAGGER_STEP = 40

/** Shared by the menu items: only runs when the user allows motion. */
const reveal =
  "transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none"

export function Navbar({
  items,
  cta,
  homeHref = "#home",
}: {
  items: NavItem[]
  cta: { label: string; href: string }
  /** Where the logo goes. Use "/" on pages other than the landing page. */
  homeHref?: string
}) {
  const session = useNavSession()
  const resolved = session.status !== "loading"
  const user = session.status === "user" ? session.user : null
  const [open, setOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const headerRef = React.useRef<HTMLElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // The menu overlays the page, so let it close like any other popover.
  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      toggleRef.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  return (
    <header ref={headerRef} className="sticky top-0 z-50">
      <Container className="pt-3 sm:pt-4">
        {/* Positioning context so the mobile menu can float over the page */}
        <div className="relative">
          <nav
            aria-label="Navigasi utama"
            className={cn(
              "glass flex items-center justify-between gap-3 rounded-full p-2 pl-4 transition-all duration-300",
              scrolled && "shadow-[0_18px_50px_-24px_rgb(15_60_30/0.4)]"
            )}
          >
            <a
              href={homeHref}
              className="flex items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="PasuruanDev, ke beranda"
            >
              <Logo markClassName="h-9 lg:h-7" />
            </a>

            <ul className="hidden items-center gap-1 lg:flex">
              {items.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="rounded-full px-3 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-[var(--glass-bg-strong)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2">
              {!resolved ? (
                // Empty on purpose. Takes the width of the join button so the
                // menu links do not shift when the real button appears.
                <span
                  aria-hidden="true"
                  className="hidden h-11 w-48 sm:block"
                />
              ) : user ? (
                <Link
                  href={site.memberUrl}
                  title={user.name}
                  className="hidden h-11 max-w-60 items-center gap-2.5 rounded-full border border-[color-mix(in_oklch,var(--brand-green),transparent_68%)] bg-[color-mix(in_oklch,var(--brand-green),transparent_88%)] py-1.5 pr-4 pl-1.5 text-sm font-semibold text-foreground transition-colors outline-none hover:bg-[color-mix(in_oklch,var(--brand-green),transparent_80%)] focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
                >
                  <MemberAvatar
                    name={user.name}
                    image={user.image}
                    className="size-8 text-xs"
                  />
                  <span className="truncate">{user.name}</span>
                  <span className="sr-only">, ke area member</span>
                </Link>
              ) : (
                <ButtonPrimary
                  href={cta.href}
                  className="hidden sm:inline-flex"
                  size="md"
                >
                  {cta.label}
                  <ArrowRightIcon weight="bold" className="size-4" />
                </ButtonPrimary>
              )}

              <ThemeToggle />

              <button
                ref={toggleRef}
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "Tutup menu" : "Buka menu"}
                className="chip inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:hidden"
              >
                <span aria-hidden="true" className="relative block size-5">
                  <ListIcon
                    weight="bold"
                    className={cn(
                      "absolute inset-0 size-5 transition-[opacity,rotate,scale] duration-300 ease-out motion-reduce:transition-none",
                      open
                        ? "scale-50 rotate-90 opacity-0"
                        : "scale-100 rotate-0 opacity-100"
                    )}
                  />
                  <XIcon
                    weight="bold"
                    className={cn(
                      "absolute inset-0 size-5 transition-[opacity,rotate,scale] duration-300 ease-out motion-reduce:transition-none",
                      open
                        ? "scale-100 rotate-0 opacity-100"
                        : "scale-50 -rotate-90 opacity-0"
                    )}
                  />
                </span>
              </button>
            </div>
          </nav>

          {/*
            Always mounted so it can animate out as well as in. While closed it
            is `invisible`, which also removes its links from the tab order and
            the accessibility tree.
          */}
          <div
            id="mobile-menu"
            className={cn(
              "glass-strong absolute inset-x-0 top-full mt-2 max-h-[calc(100svh-6.5rem)] origin-top overflow-y-auto overscroll-contain rounded-lg p-3 lg:hidden",
              "transition-[opacity,translate,scale,visibility] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              open
                ? "visible translate-y-0 scale-100 opacity-100 duration-300"
                : "pointer-events-none invisible -translate-y-2 scale-[0.97] opacity-0 duration-200"
            )}
          >
            <ul className="flex flex-col">
              {items.map((item, i) => (
                <li
                  key={item.href}
                  className={cn(
                    reveal,
                    open
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1.5 opacity-0"
                  )}
                  style={{
                    transitionDelay: open
                      ? `${STAGGER_START + i * STAGGER_STEP}ms`
                      : "0ms",
                  }}
                >
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-4 py-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-[var(--glass-bg-strong)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            {resolved ? (
              <div
                className={cn(
                  "mt-2",
                  reveal,
                  open
                    ? "translate-y-0 opacity-100"
                    : "-translate-y-1.5 opacity-0"
                )}
                style={{
                  transitionDelay: open
                    ? `${STAGGER_START + items.length * STAGGER_STEP}ms`
                    : "0ms",
                }}
              >
                {user ? (
                  <Link
                    href={site.memberUrl}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 rounded-lg border border-[color-mix(in_oklch,var(--brand-green),transparent_68%)] bg-[color-mix(in_oklch,var(--brand-green),transparent_88%)] p-3 transition-colors outline-none hover:bg-[color-mix(in_oklch,var(--brand-green),transparent_80%)] focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MemberAvatar
                      name={user.name}
                      image={user.image}
                      className="size-10 text-sm"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">
                        {user.name}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        Area Member
                      </span>
                    </span>
                    <ArrowRightIcon
                      weight="bold"
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                  </Link>
                ) : (
                  <ButtonPrimary
                    href={cta.href}
                    onClick={() => setOpen(false)}
                    className="w-full"
                  >
                    {cta.label}
                    <ArrowRightIcon weight="bold" className="size-4" />
                  </ButtonPrimary>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </Container>
    </header>
  )
}
