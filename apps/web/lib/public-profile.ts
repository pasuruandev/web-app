import "server-only"

import { apiUrl } from "@/lib/api-url"
import {
  MAX_USERNAME_LENGTH,
  MIN_USERNAME_LENGTH,
  type JobLevel,
} from "@/lib/profile"

/**
 * A member's profile as anyone can see it (`GET /members/:username` on the
 * Elysia API), for the public page `/profile/:username`. No email: the API
 * never sends it.
 */
export type PublicProfile = {
  /** Lowercase, no "@" */
  username: string
  name: string
  /** Profile photo URL from Google, or `null` if the account has none */
  image: string | null
  isMentor: boolean
  occupationName: string
  /** `null` for a profile saved before the field existed */
  jobLevel: JobLevel | null
  institution: string | null
  workExperienceYears: number | null
  province: string
  regency: string
  bio: string | null
  skills: string[] | null
  /** Handle only, no "@" and no full URL */
  instagram: string | null
  github: string | null
  linkedin: string | null
  /** Year the member joined the community, or `null` if not set */
  joinedYear: number | null
  /** ISO date ("2026-03-14") the account was created */
  joinedAt: string
}

// What a username can look like, so a junk path such as /profile/x never
// reaches the API. Upper case is allowed: the API lowercases it.
const USERNAME_PARAM = new RegExp(
  `^[A-Za-z0-9_]{${MIN_USERNAME_LENGTH},${MAX_USERNAME_LENGTH}}$`
)

/** How long a fetched profile is reused before the API is asked again. */
const REVALIDATE_SECONDS = 60

/**
 * The public profile of `username`, or `null` when there is no such member.
 *
 * Throws when the API cannot answer (down, or an error): the page then shows
 * an error instead of a false "not found", and Next.js does not cache it.
 * No cookies are forwarded: the profile is the same for everyone, so the
 * answer can be cached and shared.
 */
export async function fetchPublicProfile(
  username: string
): Promise<PublicProfile | null> {
  if (!USERNAME_PARAM.test(username)) return null

  const response = await fetch(`${apiUrl}/members/${username}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  })
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`[public-profile] get failed: HTTP ${response.status}`)
  }

  const body = (await response.json()) as { data?: PublicProfile }
  if (!body.data) {
    throw new Error("[public-profile] get answered without a profile")
  }
  return body.data
}

/**
 * Community mentors (`GET /members/mentors`), for the landing page.
 * Returns `[]` if the API is unreachable or returns no data so the landing
 * page stays resilient.
 */
export async function fetchPublicMentors(): Promise<PublicProfile[]> {
  try {
    const response = await fetch(`${apiUrl}/members/mentors`, {
      next: { revalidate: REVALIDATE_SECONDS },
    })
    if (!response.ok) return []

    const body = (await response.json()) as { data?: PublicProfile[] }
    return Array.isArray(body.data) ? body.data : []
  } catch {
    return []
  }
}
