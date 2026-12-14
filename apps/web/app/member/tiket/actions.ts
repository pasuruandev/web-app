"use server"

import { revalidatePath } from "next/cache"
import { getMember } from "@/lib/dal"
import { cancelEventRegistration } from "@/lib/event-registrations"
import { getMemberTickets, type MemberTicket } from "@/lib/tickets"

/**
 * Tickets for whoever is actually signed in, checked server-side on every
 * call rather than scoped by a member id the client sends — a client
 * cannot ask for another member's tickets this way. Returns `null` when
 * nobody is signed in, so the page can send the visitor to sign-in.
 */
export async function fetchMemberTickets(): Promise<MemberTicket[] | null> {
  const member = await getMember()
  if (!member) return null
  return getMemberTickets(member.id)
}

export type CancelTicketResult =
  | { status: "success" }
  | { status: "unauthorized" }
  | { status: "error"; message: string }

export async function cancelMemberTicketAction(
  registrationId: string
): Promise<CancelTicketResult> {
  const member = await getMember()
  if (!member) {
    return { status: "unauthorized" }
  }

  const result = await cancelEventRegistration(registrationId)
  if (result.status === "unauthorized") {
    return { status: "unauthorized" }
  }
  if (result.status === "forbidden" || result.status === "error") {
    return { status: "error", message: result.message }
  }

  revalidatePath("/member/tiket")
  revalidatePath(`/events/${result.registration.eventSlug}`)

  return { status: "success" }
}
