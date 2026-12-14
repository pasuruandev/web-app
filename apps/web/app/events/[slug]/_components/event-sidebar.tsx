import Link from "next/link"
import type { Icon } from "@phosphor-icons/react"
import {
  ArrowRightIcon,
  ArrowSquareOutIcon,
  BuildingsIcon,
  ClockIcon,
  GlobeSimpleIcon,
  MapPinIcon,
  TagIcon,
} from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"

import { EventDateTile } from "@/components/event-date-tile"
import { ButtonPrimary } from "@/components/primitives"
import {
  EventRegistrationButton,
  type EventRegistrationAuthState,
} from "./event-registration-button"
import { site, type EventItem } from "../../../_data/content"

function formatFee(fee: number) {
  if (fee === 0) return "Gratis"
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(fee)
}

function InfoRow({
  icon: Icon,
  label,
  tone = "green",
  children,
}: {
  icon: Icon
  label: string
  tone?: "green" | "orange"
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3.5 py-4">
      <span
        aria-hidden="true"
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-md border border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_84%),color-mix(in_oklch,var(--brand-orange),transparent_86%))]",
          tone === "green"
            ? "text-[var(--brand-green-ink)]"
            : "text-[var(--brand-orange-ink)]"
        )}
      >
        <Icon weight="bold" className="size-[1.125rem]" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm leading-relaxed font-semibold text-foreground/90">
          {children}
        </dd>
      </div>
    </div>
  )
}

export function EventSidebar({
  event,
  registrationAuthState,
}: {
  event: EventItem
  registrationAuthState: EventRegistrationAuthState
}) {
  const isUpcoming = event.status === "upcoming"

  return (
    <aside
      aria-labelledby="info-event"
      className="glass-strong relative overflow-hidden rounded-lg lg:sticky lg:top-24"
    >
      {/* Decorative: soft orange glow in the top-right corner */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 size-56 rounded-full bg-[image:radial-gradient(circle,color-mix(in_oklch,var(--brand-orange),transparent_82%),transparent_70%)]"
      />

      {/* Date and time up front: the first thing people look for */}
      <div className="relative flex items-center gap-4 px-6 pt-6 pb-5">
        <EventDateTile date={event.date} />
        <div className="min-w-0">
          <h2
            id="info-event"
            className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
          >
            Informasi Event
          </h2>
          <time
            dateTime={event.date}
            className="mt-1 block text-base leading-snug font-bold"
          >
            {event.dateLabel}
          </time>
          {event.timeLabel ? (
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <ClockIcon
                weight="bold"
                aria-hidden="true"
                className="size-4 shrink-0 text-[var(--brand-green-ink)]"
              />
              <span className="sr-only">Waktu:</span>
              {event.timeLabel}
            </p>
          ) : null}
        </div>
      </div>

      {/* Details */}
      <dl className="relative mx-6 divide-y divide-[var(--glass-hairline)] border-y border-[var(--glass-hairline)]">
        <InfoRow
          icon={event.isOnline ? GlobeSimpleIcon : MapPinIcon}
          label={event.isOnline ? "Platform" : "Lokasi"}
          tone="orange"
        >
          {event.location}
          {event.address ? (
            <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
              {event.address}
            </span>
          ) : null}
        </InfoRow>
        <InfoRow icon={TagIcon} label="Kategori">
          {event.category}
        </InfoRow>
        <InfoRow icon={BuildingsIcon} label="Penyelenggara">
          {event.organizer ?? site.name}
        </InfoRow>
      </dl>

      {/* Price and action */}
      <div className="relative flex flex-col gap-4 p-6 pt-5">
        {event.fee !== undefined ? (
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Biaya
            </p>
            <p
              className={cn(
                "text-2xl leading-none font-extrabold",
                event.fee === 0
                  ? "text-[var(--brand-green-ink)]"
                  : "text-foreground"
              )}
            >
              {formatFee(event.fee)}
            </p>
          </div>
        ) : null}

        {isUpcoming ? (
          <div className="flex flex-col gap-2.5">
            <EventRegistrationButton
              eventSlug={event.slug}
              eventTitle={event.title}
              registrationLabel={event.registration?.label}
              authState={registrationAuthState}
              className="w-full"
            />
            {event.registration ? (
              <ButtonPrimary
                href={event.registration.url}
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                className="w-full"
              >
                {event.registration.label}
                <ArrowSquareOutIcon weight="bold" className="size-4" />
                <span className="sr-only">(buka di tab baru)</span>
              </ButtonPrimary>
            ) : null}
          </div>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Event ini sudah selesai. Gabung komunitas agar tidak ketinggalan
              event berikutnya.
            </p>
            <ButtonPrimary href={site.signInUrl} size="lg" className="w-full">
              Gabung Komunitas
              <ArrowRightIcon weight="bold" className="size-4" />
            </ButtonPrimary>
          </>
        )}

        <Link
          href="/#event"
          className="group inline-flex items-center justify-center gap-1.5 rounded-sm text-sm font-semibold text-[var(--brand-green-ink)] transition-colors hover:text-[var(--brand-orange-ink)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Lihat semua event
          <ArrowRightIcon
            weight="bold"
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </aside>
  )
}
