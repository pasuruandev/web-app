"use client"

import * as React from "react"
import { PillTabs } from "@/components/pill-tabs"

import { TicketCard, type TicketWithEvent } from "./ticket-card"

/** Tiket aktif (belum dipakai) vs riwayat (sudah dipakai atau dibatalkan). */
export function TicketTabs({ tickets }: { tickets: TicketWithEvent[] }) {
  const [tab, setTab] = React.useState<"aktif" | "riwayat">("aktif")

  const aktif = tickets.filter((t) => t.status === "terkonfirmasi")
  const riwayat = tickets.filter((t) => t.status !== "terkonfirmasi")
  const list = tab === "aktif" ? aktif : riwayat

  const tabs = [
    { id: "aktif" as const, label: "Tiket Aktif", count: aktif.length },
    { id: "riwayat" as const, label: "Riwayat", count: riwayat.length },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PillTabs
        label="Filter tiket"
        tabs={tabs}
        value={tab}
        onValueChange={setTab}
      />

      {list.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {list.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </ul>
      ) : (
        <div className="glass rounded-lg p-10 text-center">
          <p className="text-sm text-muted-foreground">
            {tab === "aktif"
              ? "Belum ada tiket aktif. Daftar event terdekat untuk mendapatkan tiket."
              : "Belum ada riwayat tiket."}
          </p>
        </div>
      )}
    </div>
  )
}
