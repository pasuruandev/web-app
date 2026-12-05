"use server"

import { getMember } from "@/lib/dal"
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
