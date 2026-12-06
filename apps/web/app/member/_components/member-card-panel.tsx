import { StarIcon } from "@phosphor-icons/react"

import type { Member } from "@/lib/dal"
import { formatMonthYear } from "@/lib/format"
import { MembershipCard } from "@/components/membership-card"

/** The member's card, with the same details written out as text. */
export function MemberCardPanel({ member }: { member: Member }) {
  return (
    <section
      aria-labelledby="kartu-member-title"
      className="glass-strong rounded-lg p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="kartu-member-title" className="text-xl font-extrabold">
          Kartu Member
        </h2>
        {member.isMentor ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[image:linear-gradient(135deg,#f59e0b,#ea580c)] px-2.5 py-0.5 text-xs font-bold text-white shadow-sm shadow-orange-500/25">
            <StarIcon
              weight="fill"
              aria-hidden="true"
              className="size-3.5 shrink-0"
            />
            <span>Mentor</span>
          </span>
        ) : null}
      </div>
      <div className="mt-3">
        <MembershipCard
          name={member.name}
          badge={`Sejak ${member.joinedAt.slice(0, 4)}`}
          isMentor={member.isMentor}
        />
      </div>
      <dl className="mt-4 grid gap-3 border-t border-[var(--glass-hairline)] pt-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Nama</dt>
          <dd className="font-semibold">{member.name}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Anggota sejak</dt>
          <dd className="font-semibold">{formatMonthYear(member.joinedAt)}</dd>
        </div>
      </dl>
    </section>
  )
}
