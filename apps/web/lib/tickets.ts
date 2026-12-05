import "server-only"

/**
 * Status of a purchased ticket. Independent from the event's own
 * `status` ("upcoming" / "completed"): a confirmed ticket for an event that
 * already happened becomes "digunakan", not "terkonfirmasi".
 */
export type TicketStatus = "terkonfirmasi" | "digunakan" | "dibatalkan"

/**
 * A ticket a member has purchased for an event. Joined with `EventItem`
 * (via `eventSlug`) to show the event's title, date and location.
 */
export type MemberTicket = {
  id: string
  eventSlug: string
  /** Shown to the member as proof of purchase, e.g. at check-in */
  ticketCode: string
  ticketType: string
  quantity: number
  /** Total price paid, in rupiah. 0 means gratis. */
  price: number
  /** ISO date the ticket was purchased */
  purchasedAt: string
  status: TicketStatus
}

/**
 * Dummy tickets, keyed by member id, so the "Tiket" page can be built and
 * reviewed before ticketing has a real backend.
 *
 * TODO: Sign-in and ticketing are not connected yet (see `lib/dal.ts`). Once
 * a database or payment provider is wired up, replace the body of
 * `getMemberTickets` with a real query keyed by `memberId` and delete this
 * map. Nothing else in the member area needs to change.
 */
const dummyTicketsByMember: Record<string, MemberTicket[]> = {
  preview: [
    {
      id: "tkt-2026-nextjs-01",
      eventSlug: "meetup-web-modern-nextjs",
      ticketCode: "PASDEV-NXT-7F3K2",
      ticketType: "Reguler",
      quantity: 1,
      price: 0,
      purchasedAt: "2026-11-20",
      status: "terkonfirmasi",
    },
    {
      id: "tkt-2026-figma-01",
      eventSlug: "workshop-figma-untuk-pemula",
      ticketCode: "PASDEV-FIG-9D1Q8",
      ticketType: "Reguler",
      quantity: 1,
      price: 0,
      purchasedAt: "2026-11-28",
      status: "terkonfirmasi",
    },
    {
      id: "tkt-2022-devworkshop-01",
      eventSlug: "developer-workshop-technoscape",
      ticketCode: "TSCAPE-DWS-4M0X1",
      ticketType: "Non-Binusian",
      quantity: 1,
      price: 45000,
      purchasedAt: "2022-06-01",
      status: "digunakan",
    },
    {
      id: "tkt-2022-hackathon-01",
      eventSlug: "hackathon-5-0-technoscape",
      ticketCode: "TSCAPE-HCK-2B7R5",
      ticketType: "Tim (General)",
      quantity: 1,
      price: 120000,
      purchasedAt: "2022-06-10",
      status: "digunakan",
    },
    {
      id: "tkt-2019-ngabuburit-01",
      eventSlug: "ngabuburit-diskusi-startup-industri-4-0",
      ticketCode: "PASDEV-NGB-5T6H9",
      ticketType: "Reguler",
      quantity: 1,
      price: 0,
      purchasedAt: "2019-05-01",
      status: "dibatalkan",
    },
  ],
}

/**
 * Tickets a member has purchased, newest purchase first. Returns an empty
 * list for a member with no tickets, same as a real query would.
 */
export async function getMemberTickets(
  memberId: string
): Promise<MemberTicket[]> {
  const tickets = dummyTicketsByMember[memberId] ?? []
  return [...tickets].sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt))
}
