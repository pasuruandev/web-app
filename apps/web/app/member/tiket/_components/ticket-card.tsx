"use client"

import * as React from "react"
import Link from "next/link"
import type { Icon } from "@phosphor-icons/react"
import {
  CalendarBlankIcon,
  CheckCircleIcon,
  CircleNotchIcon,
  ClockIcon,
  GlobeSimpleIcon,
  HourglassIcon,
  MapPinIcon,
  ReceiptIcon,
  TicketIcon,
  XCircleIcon,
} from "@phosphor-icons/react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"

import type { EventItem } from "@/app/_data/content"
import { EventDateTile } from "@/components/event-date-tile"
import { formatDate, formatFee } from "@/lib/format"
import type { MemberTicket, TicketStatus } from "@/lib/tickets"
import { useMember } from "../../_components/member-session-provider"
import { cancelMemberTicketAction } from "../actions"
import { TicketDownloadModal } from "./ticket-download-modal"

/** A ticket joined with the event it belongs to, ready to render. */
export type TicketWithEvent = MemberTicket & { event: EventItem }

const statusMeta: Record<
  TicketStatus,
  { label: string; icon: Icon; className: string }
> = {
  terkonfirmasi: {
    label: "Terkonfirmasi",
    icon: CheckCircleIcon,
    className:
      "bg-[color-mix(in_oklch,var(--brand-green),transparent_82%)] text-[var(--brand-green-ink)]",
  },
  menunggu_verifikasi: {
    label: "Menunggu Verifikasi",
    icon: HourglassIcon,
    className:
      "bg-[color-mix(in_oklch,var(--brand-orange),transparent_82%)] text-[var(--brand-orange-ink)]",
  },
  menunggu_pembayaran: {
    label: "Menunggu Pembayaran",
    icon: HourglassIcon,
    className:
      "bg-[color-mix(in_oklch,var(--brand-orange),transparent_82%)] text-[var(--brand-orange-ink)]",
  },
  digunakan: {
    label: "Digunakan",
    icon: ReceiptIcon,
    className: "bg-[var(--glass-hairline)] text-muted-foreground",
  },
  dibatalkan: {
    label: "Dibatalkan",
    icon: XCircleIcon,
    className:
      "bg-[color-mix(in_oklch,var(--destructive),transparent_85%)] text-[var(--destructive)]",
  },
}

function StatusBadge({ status }: { status: TicketStatus }) {
  const meta = statusMeta[status]
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs font-semibold",
        meta.className
      )}
    >
      <meta.icon
        weight="bold"
        aria-hidden="true"
        className="size-3.5 shrink-0"
      />
      {meta.label}
    </span>
  )
}

export function TicketCard({
  ticket,
  onCancelled,
}: {
  ticket: TicketWithEvent
  onCancelled?: (ticketId: string) => void
}) {
  const { event } = ticket
  const member = useMember()
  const [confirming, setConfirming] = React.useState(false)
  const [downloadOpen, setDownloadOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const canCancel =
    ticket.status === "terkonfirmasi" ||
    ticket.status === "menunggu_verifikasi" ||
    ticket.status === "menunggu_pembayaran"
  const canDownload = ticket.status !== "dibatalkan"

  async function handleCancel() {
    setPending(true)
    setError(null)
    try {
      const result = await cancelMemberTicketAction(ticket.id)
      if (result.status === "success") {
        setConfirming(false)
        onCancelled?.(ticket.id)
        return
      }
      if (result.status === "unauthorized") {
        setError("Sesi login berakhir. Silakan login kembali.")
        return
      }
      setError(result.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <li className="glass rounded-lg p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <EventDateTile date={event.date} />
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[var(--brand-orange-ink)] uppercase">
              {event.category}
            </p>
            <h3 className="mt-0.5 text-base leading-snug font-bold">
              <Link
                href={`/events/${event.slug}`}
                className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {event.title}
              </Link>
            </h3>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlankIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-4 shrink-0"
                />
                <time dateTime={event.date}>{event.dateLabel}</time>
              </span>
              {event.timeLabel ? (
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon
                    weight="bold"
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  {event.timeLabel}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                {event.isOnline ? (
                  <GlobeSimpleIcon
                    weight="bold"
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                ) : (
                  <MapPinIcon
                    weight="bold"
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                )}
                {event.location}
              </span>
            </p>
          </div>
        </div>

        <StatusBadge status={ticket.status} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-[var(--glass-hairline)] pt-4 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Kode Tiket</dt>
          <dd className="mt-0.5 font-mono text-sm font-semibold tracking-wide break-all">
            {ticket.ticketCode}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Jenis Tiket</dt>
          <dd className="mt-0.5 text-sm font-semibold">
            {ticket.ticketType}
            {ticket.quantity > 1 ? ` × ${ticket.quantity}` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Harga</dt>
          <dd
            className={cn(
              "mt-0.5 text-sm font-semibold",
              ticket.price === 0 && "text-[var(--brand-green-ink)]"
            )}
          >
            {formatFee(ticket.price)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Dibeli</dt>
          <dd className="mt-0.5 text-sm font-semibold">
            {formatDate(ticket.purchasedAt)}
          </dd>
        </div>
      </dl>

      {canCancel || canDownload ? (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--glass-hairline)] pt-4">
          {canCancel ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setError(null)
                setConfirming(true)
              }}
              className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <XCircleIcon weight="bold" />
              Batalkan
            </Button>
          ) : null}

          {canDownload ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setDownloadOpen(true)}
            >
              <TicketIcon weight="bold" />
              Lihat Tiket
            </Button>
          ) : null}
        </div>
      ) : null}

      <TicketDownloadModal
        ticket={ticket}
        memberName={member.name}
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
      />

      <AlertDialog
        open={confirming}
        onOpenChange={(open) => {
          if (pending) return
          setConfirming(open)
          if (!open) setError(null)
        }}
      >
        <AlertDialogContent className="p-6 sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/15 text-destructive">
              <XCircleIcon weight="bold" />
            </AlertDialogMedia>
            <AlertDialogTitle>Batalkan Pendaftaran Event?</AlertDialogTitle>
            <AlertDialogDescription>
              Kamu akan membatalkan tiket{" "}
              <span className="font-mono font-semibold text-foreground">
                {ticket.ticketCode}
              </span>{" "}
              untuk event{" "}
              <span className="font-semibold text-foreground">
                {event.title}
              </span>
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error ? (
            <p className="text-center text-xs font-medium text-destructive sm:text-left">
              {error}
            </p>
          ) : null}
          <AlertDialogFooter className="-mx-6 -mb-6 p-4 px-6">
            <AlertDialogCancel disabled={pending}>
              Tidak, Kembali
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={(e) => {
                e.preventDefault()
                void handleCancel()
              }}
            >
              {pending ? (
                <>
                  <CircleNotchIcon
                    weight="bold"
                    className="animate-spin motion-reduce:animate-none"
                  />
                  Membatalkan…
                </>
              ) : (
                "Ya, Batalkan"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  )
}
