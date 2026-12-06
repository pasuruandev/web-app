import { eventCategories, type EventItem } from "@/app/_data/content"
import { EventTabs } from "./event-tabs"
import { Container, SectionHeading } from "./primitives"

export function Events({ events }: { events: EventItem[] }) {
  return (
    <section
      id="event"
      aria-labelledby="event-title"
      className="relative scroll-mt-24 py-16 sm:py-20"
    >
      <Container className="flex flex-col gap-10">
        <SectionHeading
          id="event-title"
          eyebrow="Event & Activities"
          title="Belajar dan Berkembang Lewat Event"
          description="Ikuti berbagai kegiatan PasuruanDev untuk menambah pengetahuan, memperluas relasi, dan mendapatkan pengalaman baru bersama komunitas teknologi."
        />

        {/* Event categories: plain info list, deliberately not button-like */}
        <ul
          data-reveal
          aria-label="Kategori event"
          className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-5 sm:grid-cols-3 lg:grid-cols-6"
        >
          {eventCategories.map((category) => (
            <li
              key={category.name}
              className="flex items-center gap-2.5 text-sm font-medium text-foreground/80"
            >
              <category.icon
                weight="duotone"
                aria-hidden="true"
                className="size-5 shrink-0 text-[var(--brand-green-ink)]"
              />
              {category.name}
            </li>
          ))}
        </ul>

        <EventTabs events={events} />
      </Container>
    </section>
  )
}
