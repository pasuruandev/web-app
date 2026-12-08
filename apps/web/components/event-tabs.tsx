"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import type { Icon } from "@phosphor-icons/react"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CalendarBlankIcon,
  ClockIcon,
  GithubLogoIcon,
  GlobeSimpleIcon,
  InstagramLogoIcon,
  MapPinIcon,
  MediumLogoIcon,
  TelegramLogoIcon,
} from "@phosphor-icons/react"
import { cn } from "@workspace/ui/lib/utils"

import { site, socials, type EventItem } from "@/app/_data/content"
import { EventDateTile } from "./event-date-tile"
import { PillTabs } from "./pill-tabs"
import { ButtonGlass, IconTile } from "./primitives"

const socialIcons: Record<string, Icon> = {
  Instagram: InstagramLogoIcon,
  Telegram: TelegramLogoIcon,
  GitHub: GithubLogoIcon,
  Medium: MediumLogoIcon,
}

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
/* Event card (date-led layout, with optional banner image)                   */
/* -------------------------------------------------------------------------- */

/** Date-led event card; shows a clean 16:9 banner when `event.banner` exists. */
export function EventCard({ event }: { event: EventItem }) {
  const isUpcoming = event.status === "upcoming"

  return (
    <article className="glass group relative flex flex-col gap-5 overflow-hidden rounded-lg p-6 transition-transform duration-200 hover:-translate-y-1">
      {/* Decorative: soft orange glow in the top-right corner */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 size-64 rounded-full bg-[image:radial-gradient(circle,color-mix(in_oklch,var(--brand-orange),transparent_84%),transparent_70%)]"
      />

      {/* Optional banner */}
      {event.banner ? (
        <div className="relative aspect-[16/9] overflow-hidden rounded-md border border-[var(--glass-hairline)]">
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
        </div>
      ) : null}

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

/* -------------------------------------------------------------------------- */
/* Tabs                                                                       */
/* -------------------------------------------------------------------------- */

export function EventEmptyState({
  message = "Belum ada event terdekat untuk saat ini. Pantau terus di sosial media PasuruanDev ya!",
}: {
  message?: string
}) {
  return (
    <div className="glass-strong relative overflow-hidden rounded-xl px-6 py-10 text-center sm:px-10 sm:py-12">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-[image:radial-gradient(circle,color-mix(in_oklch,var(--brand-orange),transparent_84%),transparent_70%)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 size-64 rounded-full bg-[image:radial-gradient(circle,color-mix(in_oklch,var(--brand-green),transparent_84%),transparent_70%)]"
      />

      <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4">
        <IconTile className="size-12 rounded-xl">
          <CalendarBlankIcon weight="duotone" className="size-6" />
        </IconTile>

        <p className="text-base leading-relaxed font-medium text-foreground/90 sm:text-lg">
          {message}
        </p>

        <ul
          aria-label="Sosial media PasuruanDev"
          className="mt-3 flex w-full flex-wrap justify-center gap-3"
        >
          {socials.map((social) => {
            const SocialIcon = socialIcons[social.label]
            return (
              <li
                key={social.label}
                className={
                  socials.length <= 3
                    ? "w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)]"
                    : "w-full sm:w-[calc(50%-0.375rem)] lg:w-[calc(25%-0.5625rem)]"
                }
              >
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="glass group flex items-center gap-3 rounded-lg p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {SocialIcon ? (
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_84%),color-mix(in_oklch,var(--brand-orange),transparent_86%))] text-[var(--brand-green-ink)] transition-colors group-hover:text-[var(--brand-orange-ink)]">
                      <SocialIcon weight="fill" className="size-4" />
                    </span>
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">
                      {social.label}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {social.handle}
                    </p>
                  </div>
                  <ArrowUpRightIcon
                    weight="bold"
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                  />
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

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
        <EventEmptyState />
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
