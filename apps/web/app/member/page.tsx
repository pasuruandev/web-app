import type { Metadata } from "next"

import { MemberHome } from "./_components/member-home"

export const metadata: Metadata = {
  title: "Beranda · Member PasuruanDev",
}

// A Server Component only to carry the page title; see `layout.tsx`.
export default function MemberHomePage() {
  return <MemberHome />
}
