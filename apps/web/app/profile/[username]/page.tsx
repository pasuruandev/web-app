import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { JoinCta } from "@/components/join-cta"
import { SiteShell } from "@/components/site-shell"
import { fetchPublicProfile, type PublicProfile } from "@/lib/public-profile"
import { PublicProfileView } from "./_components/public-profile-view"

type Props = { params: Promise<{ username: string }> }

/** The bio when there is one, cut for a search result, else who they are. */
function describe(profile: PublicProfile) {
  const bio = profile.bio?.replace(/\s+/g, " ").trim()
  if (bio) return bio.length > 160 ? `${bio.slice(0, 157).trimEnd()}...` : bio
  return `${profile.occupationName} di ${profile.regency}, ${profile.province}. Anggota komunitas PasuruanDev.`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params
  // Same call as the page: Next.js runs the fetch once for both.
  const profile = await fetchPublicProfile(username)
  if (!profile) return {}

  const title = `${profile.name} (@${profile.username}) · PasuruanDev`
  const description = describe(profile)
  // Always the lowercase form, so /profile/Budi and /profile/budi share one URL.
  const url = `/profile/${profile.username}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      siteName: "PasuruanDev",
      locale: "id_ID",
      title,
      description,
      url,
      username: profile.username,
    },
    twitter: { card: "summary", title, description },
  }
}

export default async function PublicProfilePage({ params }: Props) {
  const { username } = await params
  const profile = await fetchPublicProfile(username)
  if (!profile) notFound()

  return (
    <SiteShell onLanding={false}>
      <PublicProfileView profile={profile} />
      <JoinCta eventsHref="/#event" />
    </SiteShell>
  )
}
