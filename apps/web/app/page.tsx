import type { Metadata } from "next"

import { About } from "@/components/about"
import { Categories } from "@/components/categories"
import { Events } from "@/components/events"
import { Gallery } from "@/components/gallery"
import { Hero } from "@/components/hero"
import { JoinCta } from "@/components/join-cta"
import { Membership } from "@/components/membership"
import { Mentors } from "@/components/mentors"
import { SiteShell } from "@/components/site-shell"
import { fetchPublicEvents } from "@/lib/events"
import { fetchPublicMentors } from "@/lib/public-profile"
import { site } from "./_data/content"

const title = "PasuruanDev · Connect, Learn, and Grow"

export const metadata: Metadata = {
  title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "PasuruanDev",
    title,
    description: site.description,
    url: "/",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
  },
}

export const dynamic = "force-dynamic"

export default async function LandingPage() {
  const [mentors, events] = await Promise.all([
    fetchPublicMentors(),
    fetchPublicEvents(),
  ])

  return (
    <SiteShell>
      <Hero />
      <About />
      <Events events={events} />
      <Mentors mentors={mentors} />
      <Categories />
      <Membership />
      <Gallery />
      <JoinCta />
    </SiteShell>
  )
}
