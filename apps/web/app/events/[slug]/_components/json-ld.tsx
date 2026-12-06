import { site, type EventItem } from "../../../_data/content"

const WIB = "+07:00"

/** schema.org wants a date-time with offset when the time is known. */
function dateTime(date: string, time?: string) {
  return time ? `${date}T${time}:00${WIB}` : date
}

export function eventUrl(slug: string) {
  return `${site.url}/events/${slug}`
}

export function buildEventJsonLd(event: EventItem) {
  const url = eventUrl(event.slug)
  const isUpcoming = event.status === "upcoming"

  const endDate = event.endTime
    ? dateTime(event.endDate ?? event.date, event.endTime)
    : event.endDate

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.longDescription?.join(" ") ?? event.description,
    url,
    startDate: dateTime(event.date, event.startTime),
    endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: event.isOnline
      ? "https://schema.org/OnlineEventAttendanceMode"
      : "https://schema.org/OfflineEventAttendanceMode",
    location: event.isOnline
      ? {
          "@type": "VirtualLocation",
          url: event.registration?.url ?? url,
        }
      : {
          "@type": "Place",
          name: event.location,
          address: {
            "@type": "PostalAddress",
            streetAddress: event.address,
            addressLocality: "Pasuruan",
            addressRegion: "Jawa Timur",
            addressCountry: "ID",
          },
        },
    image: event.banner
      ? [
          typeof event.banner === "string"
            ? event.banner
            : `${site.url}${event.banner.src}`,
        ]
      : undefined,
    organizer: {
      "@type": "Organization",
      name: event.organizer ?? site.name,
      url: site.url,
    },
    performer: event.speakers?.length
      ? event.speakers.map((speaker) => ({
          "@type": "Person",
          name: speaker.name,
          jobTitle: speaker.role,
        }))
      : undefined,
    offers:
      event.fee === undefined
        ? undefined
        : {
            "@type": "Offer",
            price: event.fee,
            priceCurrency: "IDR",
            url: event.registration?.url ?? url,
            availability: isUpcoming ? "https://schema.org/InStock" : undefined,
          },
  }
}

export function buildBreadcrumbJsonLd(event: EventItem) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: site.url },
      {
        "@type": "ListItem",
        position: 2,
        name: "Event",
        item: `${site.url}/#event`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: event.title,
        item: eventUrl(event.slug),
      },
    ],
  }
}

/**
 * Renders structured data. `<` is escaped so a stray "</script>" in the data
 * can never close the tag early (see the Next.js JSON-LD guide).
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}
