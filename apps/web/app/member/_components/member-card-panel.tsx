"use client"

import * as React from "react"
import { ArrowsOutSimpleIcon, StarIcon } from "@phosphor-icons/react"

import { MembershipCard } from "@/components/membership-card"
import type { Member } from "@/lib/dal"
import { formatMonthYear } from "@/lib/format"
import { MemberCardModal, type CardRect } from "./member-card-modal"

/** The member's card, with the same details written out as text. */
export function MemberCardPanel({ member }: { member: Member }) {
  const [open, setOpen] = React.useState(false)
  const [originRect, setOriginRect] = React.useState<CardRect | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)

  function handleOpen() {
    const face = triggerRef.current?.querySelector("[data-member-card-face]")
    const rect = (face ?? triggerRef.current)?.getBoundingClientRect()
    if (rect) {
      setOriginRect({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      })
    } else {
      setOriginRect(null)
    }
    setOpen(true)
  }

  function handleClose() {
    setOpen(false)
    requestAnimationFrame(() => {
      triggerRef.current?.focus()
    })
  }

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
        <button
          ref={triggerRef}
          type="button"
          onClick={handleOpen}
          aria-label="Perbesar dan lihat detail kartu member"
          className={`group/trigger relative block w-full cursor-pointer rounded-xl text-left transition-transform duration-300 ease-out focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98] ${
            open ? "[&_[data-member-card-face]]:opacity-0" : ""
          }`}
        >
          <MembershipCard
            name={member.name}
            badge={`Sejak ${member.joinedAt.slice(0, 4)}`}
            isMentor={member.isMentor}
          />
          <span className="mt-1 flex items-center justify-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors group-hover/trigger:text-foreground">
            <ArrowsOutSimpleIcon className="size-3.5" aria-hidden="true" />
            <span>Klik kartu untuk perbesar</span>
          </span>
        </button>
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

      <MemberCardModal
        member={member}
        open={open}
        originRect={originRect}
        onClose={handleClose}
      />
    </section>
  )
}
