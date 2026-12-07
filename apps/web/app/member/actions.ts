"use server"

import type { EventItem } from "@/app/_data/content"
import { getMember, type Member } from "@/lib/dal"
import { fetchPublicEvents } from "@/lib/events"

/**
 * The session the member area needs on every page. The area is rendered
 * entirely client-side (CSR), so there is no Server Component left to read
 * it during render: `MemberSessionProvider` calls this once, on mount,
 * instead. Returns `null` when nobody is signed in; the caller sends the
 * visitor to sign-in itself, since this plain function call cannot redirect
 * the way a page-level `redirect()` can.
 *
 * Sign-out is not a Server Action: it runs in the browser (see
 * `account-menu.tsx`) so the API's cookie-clearing response reaches it.
 */
export async function getMemberSession(): Promise<Member | null> {
  return getMember()
}

/**
 * Fetches upcoming community events fresh from the API for the member
 * dashboard, sorted soonest first.
 */
export async function fetchUpcomingEvents(): Promise<EventItem[]> {
  const events = await fetchPublicEvents()
  return events
    .filter((event) => event.status === "upcoming")
    .sort((a, b) => a.date.localeCompare(b.date))
}
