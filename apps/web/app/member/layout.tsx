import type { Metadata } from "next"

import { MemberSessionProvider } from "./_components/member-session-provider"
import { MemberShell } from "./_components/member-shell"

export const metadata: Metadata = {
  // Private area: nothing here belongs in search results. Each page sets its
  // own title, like "Beranda · Member PasuruanDev".
  robots: { index: false, follow: false },
}

/**
 * Server Component in name only: it exists purely to declare `metadata`
 * (only a Server Component can), and does no data fetching of its own. The
 * whole member area renders and fetches its data on the client — see
 * `MemberSessionProvider`.
 */
export default function MemberLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <MemberSessionProvider>
      <MemberShell>{children}</MemberShell>
    </MemberSessionProvider>
  )
}
