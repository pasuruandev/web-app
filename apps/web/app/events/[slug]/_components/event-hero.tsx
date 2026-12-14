import Image from "next/image"
import Link from "next/link"
import {
  ArrowSquareOutIcon,
  CalendarBlankIcon,
  CaretRightIcon,
  ClockIcon,
  GlobeSimpleIcon,
  MapPinIcon,
} from "@phosphor-icons/react/ssr"
import { cn } from "@workspace/ui/lib/utils"

import { EventDateTile, dateParts } from "@/components/event-date-tile"
import { ButtonPrimary, Container } from "@/components/primitives"
import {
  EventRegistrationButton,
  type EventRegistrationAuthState,
} from "./event-registration-button"
import { site, type EventItem } from "../../../_data/content"

export function StatusPill({ status }: { status: EventItem["status"] }) {
  const isUpcoming = status === "upcoming"
  return (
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
  )
}

function Breadcrumb({ title }: { title: string }) {
  const link =
    "rounded-sm transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <li>
          <Link href="/" className={link}>
            Beranda
          </Link>
        </li>
        <li aria-hidden="true">
          <CaretRightIcon weight="bold" className="size-3" />
        </li>
        <li>
          <Link href={site.eventsUrl} className={link}>
            Event
          </Link>
        </li>
        <li aria-hidden="true">
          <CaretRightIcon weight="bold" className="size-3" />
        </li>
        <li
          aria-current="page"
          className="max-w-full min-w-0 truncate font-medium text-foreground/80"
        >
          {title}
        </li>
      </ol>
    </nav>
  )
}

function MetaItem({
  icon,
  children,
  tone = "green",
}: {
  icon: React.ReactNode
  children: React.ReactNode
  tone?: "green" | "orange"
}) {
  return (
    <li className="flex items-start gap-2.5 text-sm text-foreground/85 sm:text-base">
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 shrink-0",
          tone === "green"
            ? "text-[var(--brand-green-ink)]"
            : "text-[var(--brand-orange-ink)]"
        )}
      >
        {icon}
      </span>
      <span>{children}</span>
    </li>
  )
}

/** Poster when there is one, otherwise a large decorative date tile. */
function HeroVisual({ event }: { event: EventItem }) {
  if (event.banner) {
    return (
      <figure className="glass mx-auto w-full max-w-md overflow-hidden rounded-lg p-2 lg:max-w-none">
        {typeof event.banner === "string" ? (
          <Image
            src={event.banner}
            alt={`Poster ${event.title}`}
            width={1200}
            height={800}
            priority
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="mx-auto h-auto max-h-[34rem] w-auto max-w-full rounded-sm object-contain"
          />
        ) : (
          <Image
            src={event.banner}
            alt={`Poster ${event.title}`}
            priority
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="mx-auto h-auto max-h-[34rem] w-auto max-w-full rounded-sm object-contain"
          />
        )}
      </figure>
    )
  }

  const { year } = dateParts(event.date)
  return (
    <div
      aria-hidden="true"
      className="glass relative mx-auto flex min-h-72 w-full max-w-md flex-col items-center justify-center gap-5 overflow-hidden rounded-lg p-8 lg:max-w-none"
    >
      <span className="pointer-events-none absolute -top-28 -right-24 size-72 rounded-full bg-[image:radial-gradient(circle,color-mix(in_oklch,var(--brand-orange),transparent_80%),transparent_70%)]" />
      <span className="pointer-events-none absolute -bottom-28 -left-24 size-72 rounded-full bg-[image:radial-gradient(circle,color-mix(in_oklch,var(--brand-green),transparent_82%),transparent_70%)]" />
      <EventDateTile date={event.date} size="lg" className="relative" />
      <p className="relative text-sm font-bold tracking-[0.3em] text-muted-foreground">
        {year}
      </p>
      <p className="relative inline-flex items-center gap-2 text-sm font-semibold text-foreground/80">
        {event.isOnline ? (
          <GlobeSimpleIcon weight="bold" className="size-4" />
        ) : (
          <MapPinIcon weight="bold" className="size-4" />
        )}
        {event.isOnline ? "Online" : "Tatap muka"}
      </p>
    </div>
  )
}

export function EventHero({
  event,
  registrationAuthState,
}: {
  event: EventItem
  registrationAuthState: EventRegistrationAuthState
}) {
  const isUpcoming = event.status === "upcoming"

  return (
    <section aria-labelledby="event-title" className="pt-8 pb-10 sm:pt-10">
      <Container className="flex flex-col gap-8">
        <Breadcrumb title={event.title} />

        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div className="flex flex-col items-start gap-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold tracking-wider text-[var(--brand-orange-ink)] uppercase">
                {event.category}
              </span>
              <StatusPill status={event.status} />
              {event.hashtag ? (
                <span className="text-sm font-medium text-muted-foreground">
                  {event.hashtag}
                </span>
              ) : null}
            </div>

            <h1
              id="event-title"
              className="text-3xl leading-[1.1] font-extrabold sm:text-4xl lg:text-5xl"
            >
              {event.title}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {event.description}
            </p>

            <ul className="flex flex-col gap-2.5">
              <MetaItem
                icon={<CalendarBlankIcon weight="bold" className="size-5" />}
              >
                <time dateTime={event.date}>{event.dateLabel}</time>
              </MetaItem>
              {event.timeLabel ? (
                <MetaItem icon={<ClockIcon weight="bold" className="size-5" />}>
                  {event.timeLabel}
                </MetaItem>
              ) : null}
              <MetaItem
                tone="orange"
                icon={
                  event.isOnline ? (
                    <GlobeSimpleIcon weight="bold" className="size-5" />
                  ) : (
                    <MapPinIcon weight="bold" className="size-5" />
                  )
                }
              >
                {event.location}
              </MetaItem>
            </ul>

            {isUpcoming ? (
              <div className="flex flex-col gap-3 sm:flex-row">
                <EventRegistrationButton
                  eventSlug={event.slug}
                  eventTitle={event.title}
                  registrationLabel={event.registration?.label}
                  authState={registrationAuthState}
                  hideRegisteredState
                />
                {event.registration ? (
                  <ButtonPrimary
                    href={event.registration.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="lg"
                  >
                    {event.registration.label}
                    <ArrowSquareOutIcon weight="bold" className="size-4" />
                    <span className="sr-only">(buka di tab baru)</span>
                  </ButtonPrimary>
                ) : null}
              </div>
            ) : null}
          </div>

          <HeroVisual event={event} />
        </div>
      </Container>
    </section>
  )
}
