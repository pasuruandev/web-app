import type { Metadata } from "next"

import { MemberArticles } from "./_components/member-articles"

export const metadata: Metadata = {
  title: "Share Artikel · Member PasuruanDev",
}

export default function MemberArtikelPage() {
  return <MemberArticles />
}
