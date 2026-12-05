import type { Metadata } from "next"

import { MemberProfile } from "./_components/member-profile"

export const metadata: Metadata = {
  title: "Profil · Member PasuruanDev",
}

// A Server Component only to carry the page title; see `../layout.tsx`.
export default function ProfilePage() {
  return <MemberProfile />
}
