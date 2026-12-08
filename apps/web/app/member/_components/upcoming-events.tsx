import Link from "next/link"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CalendarBlankIcon,
  CircleNotchIcon,
  ClockIcon,
  MapPinIcon,
  VideoCameraIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react/ssr"

import type { EventItem } from "@/app/_data/content"
import { EventDateTile } from "@/components/event-date-tile"
import { ButtonPrimary, IconTile } from "@/components/primitives"

/** The next events, soonest first. Pass an already-limited list, or `null` while loading. */
export function UpcomingEvents({ events }: { events: EventItem[] | null }) {
  return (
    <section
      aria-labelledby="event-mendatang-title"
      className="glass-strong flex flex-col rounded-lg p-5 sm:p-6 lg:col-span-2"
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

      {events === null ? (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-md border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
          <CircleNotchIcon
            weight="bold"
            aria-hidden="true"
            className="size-4 animate-spin motion-reduce:animate-none"
          />
          Memuat event…
        </div>
      ) : events.length === 0 ? (
        <div className="relative mt-4 flex flex-1 flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-[var(--glass-hairline)] bg-[image:linear-gradient(135deg,color-mix(in_oklch,var(--brand-green),transparent_94%),color-mix(in_oklch,var(--brand-orange),transparent_95%))] px-5 py-10 text-center sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 left-1/2 size-44 -translate-x-1/2 rounded-full bg-[color-mix(in_oklch,var(--brand-green),transparent_84%)] blur-3xl"
          />

          <div className="relative mx-auto flex max-w-md flex-col items-center">
            <IconTile className="size-14 rounded-xl shadow-[0_8px_24px_-10px_rgb(21_128_61/0.4)]">
              <CalendarBlankIcon weight="duotone" className="size-7" />
            </IconTile>

            <h3 className="mt-4 text-base font-extrabold tracking-tight sm:text-lg">
              Belum ada event terdekat
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Jadwal meetup, workshop, dan sharing session berikutnya sedang
              disiapkan. Pantau komunitas WhatsApp untuk info tercepat atau
              lihat arsip kegiatan sebelumnya.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <ButtonPrimary
                href="https://chat.whatsapp.com/Jd15ElHLyCo15yC1vKWcM9"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4"
              >
                <WhatsappLogoIcon
                  weight="duotone"
                  aria-hidden="true"
                  className="size-4"
                />
                <span>Gabung WhatsApp</span>
                <ArrowUpRightIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-3.5"
                />
                <span className="sr-only"> (buka di tab baru)</span>
              </ButtonPrimary>

              <Link
                href="/events"
                className="glass inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold text-foreground transition-all duration-200 outline-none hover:bg-[var(--glass-bg-strong)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px"
              >
                <span>Lihat Arsip Event</span>
                <ArrowRightIcon
                  weight="bold"
                  aria-hidden="true"
                  className="size-3.5"
                />
              </Link>
            </div>
          </div>
        </div>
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
