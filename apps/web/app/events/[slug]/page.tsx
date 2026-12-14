import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { JoinCta } from "@/components/join-cta"
import { Container } from "@/components/primitives"
import { SiteShell } from "@/components/site-shell"
import { getMember } from "@/lib/dal"
import { fetchMyEventRegistration } from "@/lib/event-registrations"
import { fetchPublicEventBySlug, fetchPublicEvents } from "@/lib/events"
import { profileToValues } from "@/lib/profile"
import { fetchOccupations, fetchRegions } from "@/lib/profile-api"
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

export const dynamic = "force-dynamic"
export const dynamicParams = true

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const event = await fetchPublicEventBySlug(slug)
  if (!event) return {}

  const title = `${event.title} · PasuruanDev`
  const bannerUrl =
    typeof event.banner === "string" ? event.banner : event.banner?.src
  const images = bannerUrl
    ? [
        {
          url: bannerUrl,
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
  const [event, allEvents, member] = await Promise.all([
    fetchPublicEventBySlug(slug),
    fetchPublicEvents(),
    getMember(),
  ])
  if (!event) notFound()

  const [existingRegistration, occupations, regions] = member
    ? await Promise.all([
        fetchMyEventRegistration(event.slug),
        member.isOnboard ? fetchOccupations() : Promise.resolve(null),
        member.isOnboard ? fetchRegions() : Promise.resolve(null),
      ])
    : [null, null, null]

  const registrationAuthState = {
    isSignedIn: Boolean(member),
    isOnboard: member?.isOnboard === true,
    registration: existingRegistration,
    profileValues:
      member && member.profile
        ? profileToValues(member.name, member.profile)
        : null,
    occupations: occupations ?? [],
    regions: regions ?? [],
  }

  const related = allEvents
    .filter((item) => item.slug !== event.slug)
    .slice(0, 3)

  return (
    <SiteShell onLanding={false}>
      <JsonLd data={buildEventJsonLd(event)} />
      <JsonLd data={buildBreadcrumbJsonLd(event)} />

      <article>
        <EventHero
          event={event}
          registrationAuthState={registrationAuthState}
        />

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

          <EventSidebar
            event={event}
            registrationAuthState={registrationAuthState}
          />
        </Container>
      </article>

      <RelatedEvents events={related} />
      <JoinCta eventsHref="/#event" />
    </SiteShell>
  )
}
