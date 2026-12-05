import Link from "next/link"
import type { Icon } from "@phosphor-icons/react"
import {
  CalendarBlankIcon,
  CheckCircleIcon,
  ClockIcon,
  GlobeSimpleIcon,
  MapPinIcon,
  ReceiptIcon,
  XCircleIcon,
} from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"

import type { EventItem } from "@/app/_data/content"
import { EventDateTile } from "@/components/event-date-tile"
import { formatDate, formatFee } from "@/lib/format"
import type { MemberTicket, TicketStatus } from "@/lib/tickets"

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
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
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

export function TicketCard({ ticket }: { ticket: TicketWithEvent }) {
  const { event } = ticket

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
    </li>
  )
}
