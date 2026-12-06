import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { JoinCta } from "@/components/join-cta"
import { SiteShell } from "@/components/site-shell"
import { fetchPublicProfile, type PublicProfile } from "@/lib/public-profile"
import { PublicProfileView } from "./_components/public-profile-view"

type Props = { params: Promise<{ username: string }> }

/**
 * Rich summary for search engines and social share cards: role, institution,
 * location, and bio (or skills), trimmed to 160 characters.
 */
function describe(profile: PublicProfile) {
  const role = profile.isMentor
    ? `Mentor · ${profile.occupationName}`
    : profile.occupationName
  const headline = profile.institution
    ? `${role} di ${profile.institution}`
    : role
  const bio = profile.bio?.replace(/\s+/g, " ").trim()
  const text = bio
    ? `${headline} (${profile.regency}) — ${bio}`
    : `${headline} di ${profile.regency}, ${profile.province}. Anggota komunitas PasuruanDev.${
        profile.skills?.length
          ? ` Skills: ${profile.skills.slice(0, 4).join(", ")}.`
          : ""
      }`
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text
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
    twitter: { card: "summary_large_image", title, description },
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
