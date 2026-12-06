import type { Metadata } from "next"
import Link from "next/link"
import { CaretRightIcon } from "@phosphor-icons/react/ssr"

import { site } from "@/app/_data/content"
import { JoinCta } from "@/components/join-cta"
import { Container, Eyebrow } from "@/components/primitives"
import { SiteShell } from "@/components/site-shell"
import { fetchPublicEvents } from "@/lib/events"
import { EventExplorer } from "./_components/event-explorer"

const title = "Event & Activities · PasuruanDev"
const description =
  "Semua event dan kegiatan PasuruanDev: tech meetup, workshop, tech talk, sharing session, hackathon, dan community gathering."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.eventsUrl },
  openGraph: {
    type: "website",
    siteName: "PasuruanDev",
    locale: "id_ID",
    title,
    description,
    url: site.eventsUrl,
  },
}

const breadcrumbLink =
  "rounded-sm transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"

export const dynamic = "force-dynamic"

export default async function EventsPage() {
  const events = await fetchPublicEvents()

  return (
    <SiteShell onLanding={false}>
      <section
        id="daftar-event"
        aria-labelledby="events-title"
        className="scroll-mt-24 pt-8 pb-16 sm:pt-10 sm:pb-20"
      >
        <Container className="flex flex-col gap-10">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className={breadcrumbLink}>
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">
                <CaretRightIcon weight="bold" className="size-3" />
              </li>
              <li
                aria-current="page"
                className="font-medium text-foreground/80"
              >
                Event
              </li>
            </ol>
          </nav>

          <header className="flex max-w-2xl flex-col gap-4">
            <Eyebrow>Event & Activities</Eyebrow>
            <h1
              id="events-title"
              className="text-3xl leading-[1.1] font-extrabold sm:text-4xl lg:text-5xl"
            >
              Semua Event <span className="gradient-text">PasuruanDev</span>
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Jadwal event mendatang dan arsip kegiatan yang sudah berlalu. Cari
              berdasarkan judul atau lokasi, lalu saring per status dan
              kategori.
            </p>
          </header>

          <EventExplorer events={events} />
        </Container>
      </section>

      <JoinCta eventsHref="#daftar-event" />
    </SiteShell>
  )
}
