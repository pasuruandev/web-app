"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  ClockCounterClockwiseIcon,
  TicketIcon,
} from "@phosphor-icons/react"

import { PillTabs } from "@/components/pill-tabs"
import { ButtonPrimaryLink } from "@/components/primitives"

import { TicketCard, type TicketWithEvent } from "./ticket-card"

/** Tiket aktif (belum dipakai) vs riwayat (sudah dipakai atau dibatalkan). */
export function TicketTabs({
  tickets,
  onTicketCancelled,
}: {
  tickets: TicketWithEvent[]
  onTicketCancelled?: (ticketId: string) => void
}) {
  const [tab, setTab] = React.useState<"aktif" | "riwayat">("aktif")

  const isAktifStatus = (status: TicketWithEvent["status"]) =>
    status === "terkonfirmasi" ||
    status === "menunggu_verifikasi" ||
    status === "menunggu_pembayaran"

  const aktif = tickets.filter((t) => isAktifStatus(t.status))
  const riwayat = tickets.filter((t) => !isAktifStatus(t.status))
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
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onCancelled={onTicketCancelled}
            />
          ))}
        </ul>
      ) : (
        <TicketEmptyState
          tab={tab}
          aktifCount={aktif.length}
          riwayatCount={riwayat.length}
          onSwitchTab={setTab}
        />
      )}
    </div>
  )
}

function TicketEmptyState({
  tab,
  aktifCount,
  riwayatCount,
  onSwitchTab,
}: {
  tab: "aktif" | "riwayat"
  aktifCount: number
  riwayatCount: number
  onSwitchTab: (tab: "aktif" | "riwayat") => void
}) {
  const isAktif = tab === "aktif"

  return (
    <div className="glass relative overflow-hidden rounded-lg border border-dashed border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_94%),color-mix(in_oklch,var(--brand-orange),transparent_95%))] px-5 py-12 text-center sm:px-8 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 left-1/2 size-48 -translate-x-1/2 rounded-full bg-[color-mix(in_oklch,var(--brand-green),transparent_84%)] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-14 size-40 rounded-full bg-[color-mix(in_oklch,var(--brand-orange),transparent_88%)] blur-3xl"
      />

      <div className="relative mx-auto flex max-w-md flex-col items-center">
        {isAktif ? (
          <TicketIcon
            weight="duotone"
            aria-hidden="true"
            className="size-14 text-[var(--brand-green-ink)]"
          />
        ) : (
          <ClockCounterClockwiseIcon
            weight="duotone"
            aria-hidden="true"
            className="size-14 text-[var(--brand-green-ink)]"
          />
        )}

        <h2 className="mt-5 text-lg font-extrabold tracking-tight sm:text-xl">
          {isAktif ? "Belum ada tiket aktif" : "Belum ada riwayat tiket"}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {isAktif
            ? "Tiket dari event yang kamu ikuti akan muncul di sini lengkap dengan kode aksesnya. Yuk, temukan meetup atau workshop terdekat!"
            : "Tiket dari event yang sudah kamu hadiri atau batalkan akan tersimpan rapi di sini sebagai arsip."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {isAktif ? (
            <>
              <ButtonPrimaryLink href="/events" className="h-10 px-5">
                <CalendarBlankIcon
                  weight="duotone"
                  aria-hidden="true"
                  className="size-4"
                />
                <span>Jelajahi Event</span>
                <ArrowRightIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-3.5"
                />
              </ButtonPrimaryLink>

              {riwayatCount > 0 ? (
                <button
                  type="button"
                  onClick={() => onSwitchTab("riwayat")}
                  className="glass inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px"
                >
                  <span>Lihat Riwayat ({riwayatCount})</span>
                </button>
              ) : null}
            </>
          ) : (
            <>
              {aktifCount > 0 ? (
                <button
                  type="button"
                  onClick={() => onSwitchTab("aktif")}
                  className="glass inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px"
                >
                  <TicketIcon
                    weight="duotone"
                    aria-hidden="true"
                    className="size-4"
                  />
                  <span>Lihat Tiket Aktif ({aktifCount})</span>
                </button>
              ) : null}

              <ButtonPrimaryLink href="/events" className="h-10 px-5">
                <CalendarBlankIcon
                  weight="duotone"
                  aria-hidden="true"
                  className="size-4"
                />
                <span>Jelajahi Event</span>
                <ArrowRightIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-3.5"
                />
              </ButtonPrimaryLink>
            </>
          )}
        </div>

        {isAktif ? (
          <p className="mt-5 text-xs text-muted-foreground">
            Sudah mendaftar tapi tiket belum muncul?{" "}
            <Link
              href="/member"
              className="font-semibold text-[var(--brand-green-ink)] underline-offset-4 hover:underline"
            >
              Cek beranda member
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  )
}
