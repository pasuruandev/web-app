"use client"

import * as React from "react"
import Image, { type StaticImageData } from "next/image"
import Link from "next/link"
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  ClockIcon,
  GlobeSimpleIcon,
  MapPinIcon,
} from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { site, type EventItem } from "@/app/_data/content"
import { EventDateTile } from "./event-date-tile"
import { PillTabs } from "./pill-tabs"
import { ButtonGlass } from "./primitives"

/* -------------------------------------------------------------------------- */
/* Shared pieces                                                              */
/* -------------------------------------------------------------------------- */

function eventHref(slug: string) {
  return `/events/${slug}`
}

function DetailLink({ slug, title }: { slug: string; title: string }) {
  return (
    <Link
      href={eventHref(slug)}
      aria-label={`Lihat detail: ${title}`}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-green-ink)] transition-colors hover:text-[var(--brand-orange-ink)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      Lihat Detail
      <ArrowRightIcon
        weight="bold"
        className="size-4 transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  )
}

/** Event title that links to the detail page and turns primary on hover. */
function EventTitle({
  slug,
  title,
  className,
}: {
  slug: string
  title: string
  className?: string
}) {
  return (
    <h3 className={cn("leading-snug font-bold", className)}>
      <Link
        href={eventHref(slug)}
        className="rounded-sm transition-colors duration-200 hover:text-primary focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {title}
      </Link>
    </h3>
  )
}

function LocationIcon({ isOnline }: { isOnline: boolean }) {
  const Icon = isOnline ? GlobeSimpleIcon : MapPinIcon
  return (
    <Icon
      weight="bold"
      aria-hidden="true"
      className="size-4 shrink-0 text-[var(--brand-orange-ink)]"
    />
  )
}

/* -------------------------------------------------------------------------- */
/* Card with a banner image                                                   */
/* -------------------------------------------------------------------------- */

function BannerEventCard({
  event,
}: {
  event: EventItem & { banner: StaticImageData }
}) {
  const isUpcoming = event.status === "upcoming"

  return (
    <article className="glass group flex flex-col overflow-hidden rounded-lg transition-transform duration-200 hover:-translate-y-1">
      {/* Banner */}
      <div className="relative aspect-[16/9] overflow-hidden border-b border-[var(--glass-hairline)]">
        <Image
          src={event.banner}
          alt=""
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          className={cn(
            event.bannerFit === "poster"
              ? "bg-[color-mix(in_oklch,var(--brand-green),transparent_90%)] object-contain"
              : "object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          )}
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="glass-strong rounded-full px-2.5 py-1 text-xs font-semibold text-foreground">
            {event.category}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-semibold",
              isUpcoming
                ? "bg-[var(--brand-green-strong)] text-white"
                : "glass-strong text-muted-foreground"
            )}
          >
            {isUpcoming ? "Upcoming" : "Completed"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-4 p-5">
        <EventTitle slug={event.slug} title={event.title} className="text-lg" />

        <dl className="flex flex-col gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <CalendarBlankIcon
              weight="bold"
              aria-hidden="true"
              className="size-4 shrink-0 text-[var(--brand-green-ink)]"
            />
            <dt className="sr-only">Tanggal</dt>
            <dd>
              <time dateTime={event.date}>{event.dateLabel}</time>
            </dd>
          </div>
          {event.timeLabel ? (
            <div className="flex items-center gap-2">
              <ClockIcon
                weight="bold"
                aria-hidden="true"
                className="size-4 shrink-0 text-[var(--brand-green-ink)]"
              />
              <dt className="sr-only">Waktu</dt>
              <dd>{event.timeLabel}</dd>
            </div>
          ) : null}
          <div className="flex items-center gap-2">
            <LocationIcon isOnline={event.isOnline} />
            <dt className="sr-only">Lokasi</dt>
            <dd>{event.location}</dd>
          </div>
        </dl>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {event.description}
        </p>

        <div className="mt-auto pt-1">
          <DetailLink slug={event.slug} title={event.title} />
        </div>
      </div>
    </article>
  )
}

/* -------------------------------------------------------------------------- */
/* Card without an image: date-led layout                                     */
/* -------------------------------------------------------------------------- */

function PlainEventCard({ event }: { event: EventItem }) {
  const isUpcoming = event.status === "upcoming"

  return (
    <article className="glass group relative flex flex-col gap-5 overflow-hidden rounded-lg p-6 transition-transform duration-200 hover:-translate-y-1">
      {/* Decorative: soft orange glow in the top-right corner */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 size-64 rounded-full bg-[image:radial-gradient(circle,color-mix(in_oklch,var(--brand-orange),transparent_84%),transparent_70%)]"
      />

      {/* Category + status */}
      <div className="relative flex items-center justify-between gap-3">
        <span className="text-xs font-bold tracking-wider text-[var(--brand-orange-ink)] uppercase">
          {event.category}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
            isUpcoming
              ? "bg-[color-mix(in_oklch,var(--brand-green),transparent_82%)] text-[var(--brand-green-ink)]"
              : "bg-[var(--glass-hairline)] text-muted-foreground"
          )}
        >
          {isUpcoming ? (
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-[var(--brand-green)] motion-safe:animate-pulse"
            />
          ) : null}
          {isUpcoming ? "Upcoming" : "Completed"}
        </span>
      </div>

      {/* Date tile + full date and time */}
      <div className="relative flex items-center gap-4">
        <EventDateTile date={event.date} />

        <div className="flex min-w-0 flex-col gap-1">
          <time
            dateTime={event.date}
            className="text-sm font-semibold text-foreground"
          >
            {event.dateLabel}
          </time>
          {event.timeLabel ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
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

      {/* Title + description */}
      <div className="relative flex flex-col gap-2">
        <EventTitle slug={event.slug} title={event.title} className="text-xl" />
        <p className="text-sm leading-relaxed text-muted-foreground">
          {event.description}
        </p>
      </div>

      {/* Location + link */}
      <div className="relative mt-auto flex flex-col gap-4">
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <span className="mt-0.5">
            <LocationIcon isOnline={event.isOnline} />
          </span>
          <span className="sr-only">Lokasi:</span>
          {event.location}
        </p>
        <div className="border-t border-[var(--glass-hairline)] pt-4">
          <DetailLink slug={event.slug} title={event.title} />
        </div>
      </div>
    </article>
  )
}

/** Banner card when the event has one, otherwise the date-led card. */
export function EventCard({ event }: { event: EventItem }) {
  return event.banner ? (
    <BannerEventCard event={{ ...event, banner: event.banner }} />
  ) : (
    <PlainEventCard event={event} />
  )
}

/* -------------------------------------------------------------------------- */
/* Tabs                                                                       */
/* -------------------------------------------------------------------------- */

export function EventTabs({ events }: { events: EventItem[] }) {
  const [tab, setTab] = React.useState<"upcoming" | "completed">("upcoming")

  const upcoming = events.filter((e) => e.status === "upcoming")
  const completed = events.filter((e) => e.status === "completed")
  const list = tab === "upcoming" ? upcoming : completed

  const tabs = [
    {
      id: "upcoming" as const,
      label: "Upcoming Events",
      count: upcoming.length,
    },
    { id: "completed" as const, label: "Past Events", count: completed.length },
  ]

  return (
    <div className="flex flex-col gap-8">
      {/* Tab switch */}
      <PillTabs
        label="Filter event"
        tabs={tabs}
        value={tab}
        onValueChange={setTab}
      />

      {/* Cards */}
      {list.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((event) => (
            <EventCard key={event.slug} event={event} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-lg p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Belum ada event pada kategori ini. Pantau terus kanal komunitas ya.
          </p>
        </div>
      )}

      <div className="flex justify-center">
        <ButtonGlass href={site.eventsUrl}>
          Lihat Semua Event
          <ArrowRightIcon weight="bold" className="size-4" />
        </ButtonGlass>
      </div>
    </div>
  )
}
