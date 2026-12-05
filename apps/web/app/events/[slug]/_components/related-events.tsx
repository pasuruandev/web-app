import Link from "next/link"
import { ArrowRightIcon } from "@phosphor-icons/react/ssr"

import { EventDateTile } from "@/components/event-date-tile"
import { Container, SectionHeading } from "@/components/primitives"
import type { EventItem } from "../../../_data/content"
import { StatusPill } from "./event-hero"

export function RelatedEvents({ events }: { events: EventItem[] }) {
  if (events.length === 0) return null

  return (
    <section
      id="event-lainnya"
      aria-labelledby="event-lainnya-title"
      className="scroll-mt-24 py-12 sm:py-16"
    >
      <Container className="flex flex-col gap-8">
        <SectionHeading
          id="event-lainnya-title"
          eyebrow="Event Lainnya"
          title="Jelajahi Event Lain"
        />

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <li
              key={event.slug}
              className="glass group relative flex items-start gap-4 rounded-lg p-5 transition-transform duration-200 hover:-translate-y-1 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring"
            >
              <EventDateTile date={event.date} />
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold tracking-wider text-[var(--brand-orange-ink)] uppercase">
                    {event.category}
                  </span>
                  <StatusPill status={event.status} />
                </div>
                <h3 className="text-base leading-snug font-bold">
                  {/* The ::after makes the whole card the click target. */}
                  <Link
                    href={`/events/${event.slug}`}
                    className="transition-colors duration-200 outline-none group-hover:text-primary after:absolute after:inset-0 after:rounded-lg"
                  >
                    {event.title}
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground">
                  <time dateTime={event.date}>{event.dateLabel}</time>
                </p>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand-green-ink)]"
                >
                  Lihat Detail
                  <ArrowRightIcon
                    weight="bold"
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
