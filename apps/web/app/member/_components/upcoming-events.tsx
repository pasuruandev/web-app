import Link from "next/link"
import {
  ArrowRightIcon,
  CalendarBlankIcon,
  ClockIcon,
  MapPinIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react/ssr"

import { site, type EventItem } from "@/app/_data/content"
import { EventDateTile } from "@/components/event-date-tile"

/** The next events, soonest first. Pass an already-limited list. */
export function UpcomingEvents({ events }: { events: EventItem[] }) {
  return (
    <section
      aria-labelledby="event-mendatang-title"
      className="glass-strong rounded-lg p-5 sm:p-6 lg:col-span-2"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="event-mendatang-title" className="text-xl font-extrabold">
          Event Mendatang
        </h2>
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-semibold text-[var(--brand-green-ink)] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          Semua event
          <ArrowRightIcon weight="bold" aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {events.length === 0 ? (
        <p className="mt-4 rounded-md border border-dashed border-border px-4 py-8 text-center text-sm leading-relaxed text-muted-foreground">
          Belum ada event yang dijadwalkan. Kabar terbaru selalu diumumkan di{" "}
          <a
            href={site.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--brand-green-ink)] underline underline-offset-2"
          >
            grup Telegram
            <span className="sr-only"> (buka di tab baru)</span>
          </a>
          .
        </p>
      ) : (
        <ul className="mt-2 flex flex-col divide-y divide-[var(--glass-hairline)]">
          {events.map((event) => (
            <li key={event.slug}>
              <Link
                href={`/events/${event.slug}`}
                className="group -mx-2 flex items-start gap-4 rounded-md px-2 py-4 transition-colors outline-none hover:bg-[color-mix(in_oklch,var(--brand-green),transparent_92%)] focus-visible:ring-2 focus-visible:ring-ring"
              >
                <EventDateTile date={event.date} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-wide text-[var(--brand-orange-ink)] uppercase">
                    {event.category}
                  </p>
                  <h3 className="mt-0.5 text-base leading-snug font-bold">
                    {event.title}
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
                        <VideoCameraIcon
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
                <ArrowRightIcon
                  weight="bold"
                  aria-hidden="true"
                  className="mt-1 hidden size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none sm:block"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
