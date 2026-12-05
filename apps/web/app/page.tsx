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
import { fetchPublicMentors } from "@/lib/public-profile"
import { site } from "./_data/content"

export const metadata: Metadata = {
  title: "PasuruanDev · Connect, Learn, and Grow",
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "PasuruanDev",
    title: "PasuruanDev · Connect, Learn, and Grow",
    description: site.description,
    locale: "id_ID",
    type: "website",
  },
}

export default async function LandingPage() {
  const mentors = await fetchPublicMentors()

  return (
    <SiteShell>
      <Hero />
      <About />
      <Events />
      <Mentors mentors={mentors} />
      <Categories />
      <Membership />
      <Gallery />
      <JoinCta />
    </SiteShell>
  )
}
