import type { Metadata } from "next"

import { MemberTickets } from "./_components/member-tickets"

export const metadata: Metadata = {
  title: "Tiket · Member PasuruanDev",
}

// A Server Component only to carry the page title; see `../layout.tsx`.
export default function MemberTicketsPage() {
  return <MemberTickets />
}
