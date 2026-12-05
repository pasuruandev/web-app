"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import {
  CaretUpDownIcon,
  MoonStarsIcon,
  SignOutIcon,
  SunIcon,
} from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { authClient } from "@/lib/auth-client"
import { MemberAvatar } from "@/components/member-avatar"

type SidebarMember = { name: string; email: string; image: string | null }

const menuItemClass =
  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-foreground/80 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"

/**
 * Account trigger (avatar, name, email) that opens a small popover with the
 * theme toggle and sign-out. One instance each in the desktop sidebar and the
 * mobile drawer, so all of its state is local.
 */
export function AccountMenu({ member }: { member: SidebarMember }) {
  const { resolvedTheme, setTheme } = useTheme()
  // `resolvedTheme` is only known after hydration. Showing a fixed label
  // until then avoids a server/client text mismatch.
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  const isDark = mounted && resolvedTheme === "dark"

  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const panelId = React.useId()

  const close = React.useCallback(() => setOpen(false), [])

  const router = useRouter()
  // Runs in the browser, not as a Server Action: the API clears the session
  // cookie in its response, and only a browser request receives that.
  const signOut = React.useCallback(async () => {
    const { error } = await authClient.signOut()
    if (error) {
      // Still signed in, so stay put rather than pretend otherwise.
      console.error("Sign-out failed:", error)
      return
    }
    router.replace("/")
    router.refresh()
  }, [router])

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className="relative border-t border-[var(--glass-hairline)] p-3"
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors outline-none hover:bg-[color-mix(in_oklch,var(--brand-green),transparent_92%)] focus-visible:ring-2 focus-visible:ring-ring"
      >
        <MemberAvatar
          name={member.name}
          image={member.image}
          className="size-10 text-sm"
        />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 block text-sm leading-snug font-semibold">
            {member.name}
          </span>
          <span
            title={member.email}
            className="block truncate text-xs text-muted-foreground"
          >
            {member.email}
          </span>
        </span>
        <CaretUpDownIcon
          weight="bold"
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
      </button>

      {/* Opens upward: the trigger sits at the bottom of the sidebar, so
          there is little room to open a panel below it. */}
      <div
        id={panelId}
        className={cn(
          "glass-strong absolute inset-x-3 bottom-full z-10 mb-2 origin-bottom rounded-lg p-1.5",
          "transition-[opacity,translate,scale,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible translate-y-1 scale-[0.98] opacity-0"
        )}
      >
        <button
          type="button"
          onClick={() => {
            setTheme(isDark ? "light" : "dark")
            close()
            triggerRef.current?.focus()
          }}
          className={cn(
            menuItemClass,
            "hover:bg-[color-mix(in_oklch,var(--brand-green),transparent_90%)] hover:text-foreground"
          )}
        >
          {isDark ? (
            <SunIcon
              weight="duotone"
              aria-hidden="true"
              className="size-5 shrink-0"
            />
          ) : (
            <MoonStarsIcon
              weight="duotone"
              aria-hidden="true"
              className="size-5 shrink-0"
            />
          )}
          {isDark ? "Mode Terang" : "Mode Gelap"}
        </button>

        <div
          role="separator"
          aria-hidden="true"
          className="my-1 h-px bg-[var(--glass-hairline)]"
        />

        <form action={signOut}>
          <button
            type="submit"
            className={cn(
              menuItemClass,
              "hover:bg-[color-mix(in_oklch,var(--destructive),transparent_90%)] hover:text-foreground"
            )}
          >
            <SignOutIcon
              weight="duotone"
              aria-hidden="true"
              className="size-5 shrink-0"
            />
            Keluar
          </button>
        </form>
      </div>
    </div>
  )
}
