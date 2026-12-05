"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { site } from "@/app/_data/content"
import type { Member } from "@/lib/dal"
import { getMemberSession } from "../actions"

type SessionState =
  { status: "loading" } | { status: "authenticated"; member: Member }

const MemberSessionContext = React.createContext<SessionState | null>(null)
const UpdateMemberContext = React.createContext<
  ((changes: Partial<Member>) => void) | null
>(null)

/**
 * Loads the signed-in member fresh from the server once, when the member
 * area mounts, sends an unauthenticated visitor to sign-in, and a member
 * who has not finished onboarding to `/onboarding`. Until one of those
 * redirects settles the state stays "loading", so the member area never
 * flashes for someone who is not allowed in yet.
 *
 * The whole member area is client-rendered (CSR) on purpose: no page here
 * reads the session on the server, and navigating between Beranda, Tiket
 * and Profil never reloads or re-checks the session, since this provider
 * sits in the layout and stays mounted across those client-side
 * navigations. Each page still fetches its own data fresh on every visit
 * (see `fetchMemberTickets`, for instance), and any Server Action that
 * changes member data re-checks the session itself rather than trusting
 * this one client-held copy.
 */
export function MemberSessionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [state, setState] = React.useState<SessionState>({
    status: "loading",
  })

  React.useEffect(() => {
    let active = true
    getMemberSession()
      .then((member) => {
        if (!active) return
        if (!member) {
          router.replace(site.signInUrl)
          return
        }
        if (!member.isOnboard) {
          router.replace(site.onboardingUrl)
          return
        }
        setState({ status: "authenticated", member })
      })
      .catch((error: unknown) => {
        // The Server Action itself failed (e.g. rejected behind a proxy).
        // Without this the page would stay on the loading spinner forever.
        console.error("[member] getMemberSession failed:", error)
        if (active) router.replace(site.signInUrl)
      })
    return () => {
      active = false
    }
  }, [router])

  // Stable, so providers below it do not re-render just for holding it.
  const updateMember = React.useCallback((changes: Partial<Member>) => {
    setState((current) =>
      current.status === "authenticated"
        ? { status: "authenticated", member: { ...current.member, ...changes } }
        : current
    )
  }, [])

  return (
    <MemberSessionContext.Provider value={state}>
      <UpdateMemberContext.Provider value={updateMember}>
        {children}
      </UpdateMemberContext.Provider>
    </MemberSessionContext.Provider>
  )
}

function useMemberSessionContext() {
  const context = React.useContext(MemberSessionContext)
  if (!context) {
    throw new Error(
      "useMemberSession() must be used within <MemberSessionProvider>"
    )
  }
  return context
}

/**
 * Replaces fields of the session's member after the server accepted a change
 * (a saved profile, a new name), so everything that reads the member (the
 * sidebar, the Profil page) shows it at once, and keeps showing it after
 * navigating to another page and back. Does nothing while the session is
 * still loading.
 */
export function useUpdateMember() {
  const update = React.useContext(UpdateMemberContext)
  if (!update) {
    throw new Error(
      "useUpdateMember() must be used within <MemberSessionProvider>"
    )
  }
  return update
}

/** "loading", or the signed-in member once the session resolves. */
export function useMemberSession() {
  return useMemberSessionContext()
}

/**
 * The signed-in member, without the loading state. Only call this from a
 * member page's content, which `MemberShell` renders only once the session
 * has resolved (see `member-shell.tsx`) — never from something that can
 * render before then.
 */
export function useMember(): Member {
  const session = useMemberSessionContext()
  if (session.status !== "authenticated") {
    throw new Error(
      "useMember() was called before the session finished loading"
    )
  }
  return session.member
}
