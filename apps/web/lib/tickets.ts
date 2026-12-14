import "server-only"

import {
  fetchMyEventRegistrations,
  type EventRegistrationStatus,
} from "@/lib/event-registrations"

/**
 * Status of a registered ticket. Independent from the event's own
 * `status` ("upcoming" / "completed"): an attended ticket becomes "digunakan".
 */
export type TicketStatus =
  | "terkonfirmasi"
  | "menunggu_verifikasi"
  | "menunggu_pembayaran"
  | "digunakan"
  | "dibatalkan"

/**
 * A ticket a member has registered/purchased for an event. Joined with `EventItem`
 * (via `eventSlug`) to show the event's title, date and location.
 */
export type MemberTicket = {
  id: string
  eventSlug: string
  /** Shown to the member as proof of registration, e.g. at check-in */
  ticketCode: string
  ticketType: string
  quantity: number
  /** Total price paid, in rupiah. 0 means gratis. */
  price: number
  /** ISO date the ticket was registered */
  purchasedAt: string
  status: TicketStatus
}

function mapRegistrationStatus(status: EventRegistrationStatus): TicketStatus {
  switch (status) {
    case "pending_verification":
      return "menunggu_verifikasi"
    case "pending_payment":
      return "menunggu_pembayaran"
    case "attended":
      return "digunakan"
    case "cancelled":
      return "dibatalkan"
    case "registered":
    default:
      return "terkonfirmasi"
  }
}

/**
 * Tickets a member has registered for, newest registration first.
 */
export async function getMemberTickets(
  _memberId: string
): Promise<MemberTicket[]> {
  const registrations = await fetchMyEventRegistrations()
  if (!registrations) return []

  return registrations
    .map((reg) => ({
      id: String(reg.id),
      eventSlug: reg.eventSlug,
      ticketCode: reg.ticketCode,
      ticketType: "Member",
      quantity: 1,
      price: reg.amount,
      purchasedAt: reg.registeredAt.slice(0, 10),
      status: mapRegistrationStatus(reg.status),
    }))
    .sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt))
}
