import type { Metadata } from "next"

import { fetchPublicEvents } from "@/lib/events"
import { MemberTickets } from "./_components/member-tickets"

export const metadata: Metadata = {
  title: "Tiket · Member PasuruanDev",
}

export const dynamic = "force-dynamic"

export default async function MemberTicketsPage() {
  const events = await fetchPublicEvents()
  return <MemberTickets events={events} />
}
