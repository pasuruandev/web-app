import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { JoinCta } from "@/components/join-cta"
import { Container } from "@/components/primitives"
import { SiteShell } from "@/components/site-shell"
import { events, getEventBySlug, getRelatedEvents } from "../../_data/content"
import { EventHero } from "./_components/event-hero"
import { EventSidebar } from "./_components/event-sidebar"
import {
  AboutSection,
  AgendaSection,
  BenefitsSection,
  NotesSection,
  PartnersSection,
  SpeakersSection,
} from "./_components/event-sections"
import {
  JsonLd,
  buildBreadcrumbJsonLd,
  buildEventJsonLd,
} from "./_components/json-ld"
import { RelatedEvents } from "./_components/related-events"

type Props = { params: Promise<{ slug: string }> }

// Every event is rendered to HTML at build time. Unknown slugs return 404.
export const dynamicParams = false

export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const event = getEventBySlug(slug)
  if (!event) return {}

  const title = `${event.title} · PasuruanDev`
  const images = event.banner
    ? [
        {
          url: event.banner.src,
          width: event.banner.width,
          height: event.banner.height,
          alt: `Poster ${event.title}`,
        },
      ]
    : undefined

  return {
    title,
    description: event.description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      type: "website",
      siteName: "PasuruanDev",
      locale: "id_ID",
      title,
      description: event.description,
      url: `/events/${event.slug}`,
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description: event.description,
      images: images?.map((image) => image.url),
    },
  }
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params
  const event = getEventBySlug(slug)
  if (!event) notFound()

  return (
    <SiteShell onLanding={false}>
      <JsonLd data={buildEventJsonLd(event)} />
      <JsonLd data={buildBreadcrumbJsonLd(event)} />

      <article>
        <EventHero event={event} />

        <Container className="grid items-start gap-6 pb-12 lg:grid-cols-[1fr_21rem] lg:gap-8">
          <div className="flex min-w-0 flex-col gap-6">
            <AboutSection event={event} />
            {event.benefits?.length ? (
              <BenefitsSection benefits={event.benefits} />
            ) : null}
            <SpeakersSection event={event} />
            {event.agenda?.length ? (
              <AgendaSection agenda={event.agenda} />
            ) : null}
            {event.notes?.length ? <NotesSection notes={event.notes} /> : null}
            {event.partners?.length ? (
              <PartnersSection partners={event.partners} />
            ) : null}
          </div>

          <EventSidebar event={event} />
        </Container>
      </article>

      <RelatedEvents events={getRelatedEvents(event.slug)} />
      <JoinCta eventsHref="/#event" />
    </SiteShell>
  )
}
