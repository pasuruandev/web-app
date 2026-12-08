"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRightIcon, ListIcon, XIcon } from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { site } from "@/app/_data/content"
import { Logo } from "@/components/primitives"
import { memberMenu, type MemberMenuItem } from "../_data/menu"
import { AccountMenu } from "./account-menu"

type SidebarMember = { name: string; email: string; image: string | null }

const itemBase =
  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"

/**
 * "page" when `pathname` is the item's own page, "true" on a page under it
 * (e.g. Profil on `/member/profil/update`). Beranda is the member root, so
 * it matches only exactly, or it would light up on every member page.
 */
function currentState(
  href: string | undefined,
  pathname: string
): "page" | "true" | undefined {
  if (!href) return undefined
  if (pathname === href) return "page"
  if (href !== site.memberUrl && pathname.startsWith(`${href}/`)) return "true"
  return undefined
}

function MenuEntry({
  item,
  current,
  onNavigate,
}: {
  item: MemberMenuItem
  current: "page" | "true" | undefined
  onNavigate?: () => void
}) {
  const active = current !== undefined
  const icon = (
    <item.icon
      weight={active ? "fill" : "duotone"}
      aria-hidden="true"
      className={cn(
        "size-5 shrink-0",
        active && "text-[var(--brand-green-ink)]"
      )}
    />
  )

  // Planned page without a route yet: say so instead of linking to a 404.
  if (!item.href) {
    return (
      <span className={cn(itemBase, "text-muted-foreground")}>
        {icon}
        <span className="flex-1">{item.label}</span>
        <span className="rounded-full border border-[var(--glass-hairline)] px-2 py-0.5 text-[0.65rem] leading-none font-semibold tracking-wide uppercase">
          Segera
        </span>
      </span>
    )
  }

  const className = cn(
    itemBase,
    active
      ? "bg-[image:linear-gradient(110deg,color-mix(in_oklch,var(--brand-green),transparent_78%),color-mix(in_oklch,var(--brand-green-strong),transparent_88%))] text-foreground ring-1 ring-[color-mix(in_oklch,var(--brand-green),transparent_75%)]"
      : "text-foreground/75 hover:bg-[color-mix(in_oklch,var(--brand-green),transparent_90%)] hover:text-foreground"
  )

  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={className}
      >
        {icon}
        <span className="flex-1">{item.label}</span>
        <ArrowUpRightIcon
          weight="bold"
          aria-hidden="true"
          className="size-3.5 shrink-0 text-muted-foreground"
        />
        <span className="sr-only">(buka di tab baru)</span>
      </a>
    )
  }

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={current}
      className={className}
    >
      {icon}
      <span className="flex-1">{item.label}</span>
    </Link>
  )
}

/** Menu plus the account trigger. Rendered in the desktop sidebar and the mobile drawer. */
function SidebarBody({
  member,
  pathname,
  onNavigate,
  headerAction,
}: {
  member: SidebarMember
  pathname: string
  onNavigate?: () => void
  headerAction?: React.ReactNode
}) {
  // Both copies can be in the DOM, so heading ids must be unique per copy.
  const uid = React.useId()

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Logo is centered on the full sidebar width. The drawer close button
          is taken out of flow so it cannot shove the logo off center. */}
      <div className="relative flex w-full items-center justify-center px-4 pt-5 pb-3">
        <Link
          href={site.memberUrl}
          onClick={onNavigate}
          aria-label="PasuruanDev, ke Beranda member"
          className="flex items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo />
        </Link>
        {headerAction ? (
          <div className="absolute top-1/2 right-3 -translate-y-1/2">
            {headerAction}
          </div>
        ) : null}
      </div>

      <nav
        aria-label="Menu member"
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-3 py-3"
      >
        {memberMenu.map((group, index) => {
          const headingId = `${uid}-group-${index}`
          return (
            <div key={group.label}>
              <p
                id={headingId}
                className="px-3 pb-1.5 text-xs font-medium tracking-widest text-gray-400 uppercase"
              >
                {group.label}
              </p>
              <ul aria-labelledby={headingId} className="flex flex-col gap-0.5">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <MenuEntry
                      item={item}
                      current={currentState(item.href, pathname)}
                      onNavigate={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </nav>

      <AccountMenu member={member} />
    </div>
  )
}

/**
 * Member area navigation. Three parts, one source of menu data:
 * a fixed sidebar from `lg` up, a floating top bar below it, and the drawer
 * that top bar opens. The drawer is a fixed overlay (rather than `<dialog>`)
 * so open/close fade + slide transitions and frosted glass composite
 * identically across iOS Safari and other mobile browsers.
 */
export function MemberSidebar({ member }: { member: SidebarMember }) {
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const drawerRef = React.useRef<HTMLDivElement>(null)
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const wasOpenRef = React.useRef(false)

  // Manage focus when opening/closing and handle Escape + Tab focus trap.
  React.useEffect(() => {
    if (open) {
      wasOpenRef.current = true
      const frame = window.requestAnimationFrame(() => {
        drawerRef.current?.focus({ preventScroll: true })
      })

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false)
          return
        }

        if (event.key !== "Tab") return
        const drawer = drawerRef.current
        if (!drawer) return

        const focusables = drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        if (focusables.length === 0) return

        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (!first || !last) return

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }

      document.addEventListener("keydown", onKeyDown)
      return () => {
        window.cancelAnimationFrame(frame)
        document.removeEventListener("keydown", onKeyDown)
      }
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false
      // Safari does not focus a button on click, so restore focus explicitly.
      toggleRef.current?.focus({ preventScroll: true })
    }
  }, [open])

  // The drawer only exists below `lg`. Close it if the viewport grows past
  // that (e.g. a tablet rotates), or the page would stay inert and hidden.
  React.useEffect(() => {
    const query = window.matchMedia("(min-width: 64rem)")
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false)
    }
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])

  const closeDrawer = React.useCallback(() => setOpen(false), [])

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="glass-strong sticky top-6 hidden h-[calc(100svh-3rem)] w-64 shrink-0 self-start rounded-lg lg:flex lg:flex-col">
        <SidebarBody member={member} pathname={pathname} />
      </aside>

      {/* Mobile top bar */}
      <header className="glass sticky top-3 z-40 flex items-center justify-between rounded-full py-2 pr-2 pl-4 lg:hidden">
        <Link
          href={site.memberUrl}
          aria-label="PasuruanDev, ke Beranda member"
          className="flex items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo markClassName="h-9" />
        </Link>
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="member-drawer"
          aria-label="Buka menu"
          className="chip inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ListIcon weight="bold" aria-hidden="true" className="size-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      <div
        id="member-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu member"
        aria-hidden={!open}
        inert={!open}
        data-member-drawer-open={open ? "true" : undefined}
        className={cn(
          "fixed inset-0 z-50 transition-[visibility] duration-300 motion-reduce:transition-none lg:hidden",
          open ? "visible" : "pointer-events-none invisible"
        )}
      >
        <div
          aria-hidden="true"
          onClick={closeDrawer}
          className={cn(
            "absolute inset-0 touch-none bg-[rgb(7_19_12/0.6)] backdrop-blur-sm transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            open ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          ref={drawerRef}
          tabIndex={-1}
          className={cn(
            "glass-strong relative z-10 h-full w-80 max-w-[85vw] overflow-hidden rounded-r-lg bg-card pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform outline-none motion-reduce:transition-none",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <SidebarBody
            member={member}
            pathname={pathname}
            onNavigate={closeDrawer}
            headerAction={
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Tutup menu"
                className="chip inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring"
              >
                <XIcon weight="bold" aria-hidden="true" className="size-5" />
              </button>
            }
          />
        </div>
      </div>
    </>
  )
}
