"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CircleNotchIcon } from "@phosphor-icons/react"

import { getEventBySlug, site, type EventItem } from "@/app/_data/content"
import { Eyebrow } from "@/components/primitives"
import { fetchMemberTickets } from "../actions"
import { TicketTabs } from "./ticket-tabs"
import type { TicketWithEvent } from "./ticket-card"

export function MemberTickets({ events = [] }: { events?: EventItem[] }) {
  const router = useRouter()
  // `null` means "still loading", distinct from an empty list.
  const [tickets, setTickets] = React.useState<TicketWithEvent[] | null>(null)

  React.useEffect(() => {
    let active = true

    // Fetched fresh from the server on every mount, i.e. every time this
    // page is visited — no client or server cache in between.
    fetchMemberTickets().then((result) => {
      if (!active) return

      if (result === null) {
        router.replace(site.signInUrl)
        return
      }

      // Join each ticket with its event from API (falling back to static content.ts).
      const eventsBySlug = new Map(events.map((event) => [event.slug, event]))
      const withEvent = result.flatMap((ticket) => {
        const event =
          eventsBySlug.get(ticket.eventSlug) ?? getEventBySlug(ticket.eventSlug)
        return event ? [{ ...ticket, event }] : []
      })
      setTickets(withEvent)
    })

    return () => {
      active = false
    }
  }, [events, router])

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <Eyebrow>Tiket</Eyebrow>
        <h1 className="text-3xl leading-[1.1] font-extrabold sm:text-4xl">
          Tiket Event Saya
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Semua tiket event yang sudah kamu beli, lengkap dengan kode tiket dan
          statusnya.
        </p>
      </header>

      {tickets === null ? (
        <div className="glass flex items-center justify-center gap-2 rounded-lg p-10 text-sm text-muted-foreground">
          <CircleNotchIcon
            weight="bold"
            aria-hidden="true"
            className="size-4 animate-spin motion-reduce:animate-none"
          />
          Memuat tiket…
        </div>
      ) : (
        <TicketTabs
          tickets={tickets}
          onTicketCancelled={(ticketId) =>
            setTickets((prev) =>
              prev
                ? prev.map((ticket) =>
                    ticket.id === ticketId
                      ? { ...ticket, status: "dibatalkan" }
                      : ticket
                  )
                : prev
            )
          }
        />
      )}
    </div>
  )
}
