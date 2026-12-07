"use client"

import * as React from "react"

import type { EventItem } from "@/app/_data/content"
import { Eyebrow } from "@/components/primitives"
import { formatMonthYear } from "@/lib/format"
import { fetchUpcomingEvents } from "../actions"
import { CommunityLinks } from "./community-links"
import { MemberCardPanel } from "./member-card-panel"
import { useMember } from "./member-session-provider"
import { UpcomingEvents } from "./upcoming-events"

/** How many upcoming events the dashboard lists. */
const UPCOMING_LIMIT = 4

export function MemberHome() {
  const member = useMember()
  // `null` means "still loading", distinct from an empty list.
  const [upcoming, setUpcoming] = React.useState<EventItem[] | null>(null)

  React.useEffect(() => {
    let active = true

    fetchUpcomingEvents()
      .then((result) => {
        if (active) setUpcoming(result)
      })
      .catch((error: unknown) => {
        console.error("[member] fetchUpcomingEvents failed:", error)
        if (active) setUpcoming([])
      })

    return () => {
      active = false
    }
  }, [])

  const { eventsAttended, projectsPublished, talksGiven } = member.activity
  const summary = [
    { label: "Event Sudah Diikuti", value: String(eventsAttended) },
    { label: "Project Dipublikasikan", value: String(projectsPublished) },
    { label: "Menjadi Pembicara", value: String(talksGiven) },
    { label: "Bergabung Sejak", value: formatMonthYear(member.joinedAt) },
  ]

  const firstName = member.name.trim().split(/\s+/)[0] ?? member.name

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Eyebrow>Beranda</Eyebrow>
        <h1 className="text-3xl leading-[1.1] font-extrabold sm:text-4xl">
          Halo, <span className="gradient-text">{firstName}</span>
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Selamat datang di area member PasuruanDev. Lihat event terdekat dan
          terhubung dengan komunitas dari sini.
        </p>
      </header>

      <section aria-label="Ringkasan aktivitas kamu">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {summary.map((item) => (
            <div key={item.label} className="glass rounded-lg p-4 sm:p-5">
              <dt className="text-sm text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 text-2xl font-extrabold tracking-tight break-words sm:text-3xl">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <UpcomingEvents
          events={upcoming === null ? null : upcoming.slice(0, UPCOMING_LIMIT)}
        />
        <MemberCardPanel member={member} />
      </div>

      <CommunityLinks />
    </div>
  )
}
