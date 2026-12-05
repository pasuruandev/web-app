import type { Metadata } from "next"

import { MemberProfileUpdate } from "../_components/member-profile-update"

export const metadata: Metadata = {
  title: "Update Profil · Member PasuruanDev",
}

// A Server Component only to carry the page title; see `../../layout.tsx`.
export default function ProfileUpdatePage() {
  return <MemberProfileUpdate />
}
