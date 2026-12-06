import "server-only"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { site } from "@/app/_data/content"
import { getSession } from "@/lib/auth"
import { toMemberProfile, type MemberProfile } from "@/lib/profile"
import { fetchProfile } from "@/lib/profile-api"

export type { MemberProfile }

/**
 * What the member area is allowed to know about the signed-in person. Keep it
 * to the fields the UI needs (a DTO), never the whole user record.
 */
export type Member = {
  id: string
  name: string
  email: string
  /** Profile photo URL from Google, or `null` if the account has none */
  image: string | null
  /** ISO date ("2026-03-14") the account was created */
  joinedAt: string
  /**
   * Whether the member has finished `/onboarding`. The member area sends
   * everyone with `false` there. `/onboarding` itself stays open to
   * everyone signed in, and starts from the stored profile when there is one.
   */
  isOnboard: boolean
  /** Whether the member is marked as a mentor by portal admin. */
  isMentor: boolean
  /** The member's own totals, shown on the Beranda summary */
  activity: {
    eventsAttended: number
    projectsPublished: number
    talksGiven: number
  }
  /**
   * `null` when the member has no stored profile: not onboarded yet, or the
   * API could not be reached. The member area only opens for onboarded
   * members, so pages treat `null` as "nothing filled in".
   */
  profile: MemberProfile | null
}

/**
 * Reads the signed-in member from the Better Auth session on the Elysia API
 * (`apps/api`), through `lib/auth.ts`, with the request's cookies.
 *
 * The profile comes from the API's `GET /profile` (see `fetchProfile`), once
 * the session is known to be valid.
 *
 * TODO: `activity` (events attended, projects published, talks given) has no
 * source yet, so it is all zeros.
 *
 * Fails closed: with no session, or with the API unreachable, the answer is
 * `null`.
 */
async function readMember(): Promise<Member | null> {
  const requestHeaders = await headers()

  const session = await getSession({ headers: requestHeaders })
  if (!session) {
    // Names only, never values: shows whether the session cookie arrived.
    const names = (requestHeaders.get("cookie") ?? "")
      .split(";")
      .map((part) => part.split("=")[0]?.trim())
      .filter(Boolean)
    console.warn(
      `[dal] no session (cookies received: ${names.join(", ") || "none"})`
    )
    return null
  }

  const { user } = session
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image || null,
    joinedAt: new Date(user.createdAt).toISOString().slice(0, 10),
    // Anything but an explicit `true` counts as not onboarded, so a missing
    // field can never skip the onboarding.
    isOnboard: user.isOnboard === true,
    isMentor: user.isMentor === true,
    activity: { eventsAttended: 0, projectsPublished: 0, talksGiven: 0 },
    profile: toMemberProfile(await fetchProfile()),
  }
}

/**
 * Data Access Layer entry point for the member area. The member area is
 * rendered entirely client-side (CSR): there is no Server Component left
 * that reads the session during render, so this is called only from inside
 * Server Actions.
 *
 * Returns `null` with nobody signed in rather than redirecting, since a
 * plain function call (e.g. from a client effect) cannot redirect the way a
 * page-level `redirect()` can. `app/member/actions.ts` exposes this to the
 * client as `getMemberSession()`; the client decides what to do with `null`.
 */
export async function getMember(): Promise<Member | null> {
  return readMember()
}

/**
 * Same lookup, but redirects to sign-in instead of returning `null`. For
 * Server Actions that mutate member data from a real form submission (e.g.
 * `updateProfile`), where a missing session should hard-stop the request
 * rather than be handled by the caller.
 */
export async function verifySession(): Promise<Member> {
  const member = await getMember()
  if (!member) redirect(site.signInUrl)
  return member
}
