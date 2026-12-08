import "server-only"

import { headers } from "next/headers"
import { apiUrl } from "@/lib/api-url"
import {
  USERNAME_TAKEN_MESSAGE,
  type Occupation,
  type ProfileErrors,
  type ProfileField,
  type ProfilePayload,
  type Region,
  type StoredProfile,
  type UsernameCheck,
} from "@/lib/profile"

/**
 * Calls the profile endpoints of the Elysia API (`apps/api`) from the
 * server, forwarding the browser's cookies so the API sees the member's
 * Better Auth session. Same approach as `lib/dal.ts`.
 *
 * Used by the onboarding (`/onboarding`) and by Update Profil.
 */

const SAVE_FAILED = "Gagal menyimpan profil. Silakan coba lagi."
const API_UNREACHABLE =
  "Tidak dapat terhubung ke server. Periksa koneksi, lalu coba lagi."

type ApiEnvelope = {
  data?: unknown
  error?: unknown
}

async function forwardedCookie() {
  return (await headers()).get("cookie") ?? ""
}

/**
 * Options of the "Pekerjaan" dropdown, in the order the API returns them.
 * `null` when they could not be loaded (not signed in, or API trouble): the
 * form cannot work without them, so the page shows an error instead.
 */
export async function fetchOccupations(): Promise<Occupation[] | null> {
  try {
    const response = await fetch(`${apiUrl}/onboarding/occupations`, {
      headers: { cookie: await forwardedCookie() },
      cache: "no-store",
    })
    if (!response.ok) {
      console.error(`[profile] occupations failed: HTTP ${response.status}`)
      return null
    }
    const body = (await response.json()) as ApiEnvelope
    return Array.isArray(body.data) ? (body.data as Occupation[]) : null
  } catch (error) {
    console.error("[profile] occupations failed:", error)
    return null
  }
}

/**
 * Provinces with their kota/kabupaten, for the "Domisili" dropdowns. `null`
 * when they could not be loaded, like `fetchOccupations`.
 */
export async function fetchRegions(): Promise<Region[] | null> {
  try {
    const response = await fetch(`${apiUrl}/onboarding/regions`, {
      headers: { cookie: await forwardedCookie() },
      cache: "no-store",
    })
    if (!response.ok) {
      console.error(`[profile] regions failed: HTTP ${response.status}`)
      return null
    }
    const body = (await response.json()) as ApiEnvelope
    return Array.isArray(body.data) ? (body.data as Region[]) : null
  } catch (error) {
    console.error("[profile] regions failed:", error)
    return null
  }
}

/**
 * The signed-in member's stored profile, or `null` when there is none: the
 * member has not onboarded yet (the API answers 404), or the API could not
 * be reached. Callers treat both as "nothing to show".
 */
export async function fetchProfile(): Promise<StoredProfile | null> {
  try {
    const response = await fetch(`${apiUrl}/profile`, {
      headers: { cookie: await forwardedCookie() },
      cache: "no-store",
    })
    if (response.status === 404) return null
    if (!response.ok) {
      console.error(`[profile] get failed: HTTP ${response.status}`)
      return null
    }
    const body = (await response.json()) as ApiEnvelope
    return (body.data as StoredProfile | undefined) ?? null
  } catch (error) {
    console.error("[profile] get failed:", error)
    return null
  }
}

/**
 * Asks the API whether another member already has `username`
 * (`GET /profile/username-available`). The member's own username counts as
 * free. Never throws: when the API cannot answer, the result is "unknown",
 * and the save that follows checks again anyway.
 */
export async function fetchUsernameCheck(
  username: string
): Promise<UsernameCheck> {
  try {
    const response = await fetch(
      `${apiUrl}/profile/username-available?username=${encodeURIComponent(username)}`,
      { headers: { cookie: await forwardedCookie() }, cache: "no-store" }
    )
    if (response.status === 401) return "unauthenticated"
    if (!response.ok) {
      console.error(`[profile] username check failed: HTTP ${response.status}`)
      return "unknown"
    }
    const body = (await response.json()) as ApiEnvelope
    const available = (body.data as { available?: unknown } | undefined)
      ?.available
    if (available === true) return "available"
    if (available === false) return "taken"
    return "unknown"
  } catch (error) {
    console.error("[profile] username check failed:", error)
    return "unknown"
  }
}

/** Every way a save can end, other than success. */
export type SaveFailure =
  | { status: "unauthenticated" }
  | { status: "invalid"; fieldErrors: ProfileErrors }
  | { status: "error"; message: string }

export type SaveProfileResult = { status: "success" } | SaveFailure

/** `PUT /profile` also answers with the profile as it is stored now. */
export type UpdateProfileApiResult =
  { status: "success"; profile: StoredProfile } | SaveFailure

// The API names its fields after its columns. Only this one differs from the form.
const FORM_FIELD_BY_API_PATH: Record<string, ProfileField> = {
  name: "name",
  username: "username",
  occupationId: "occupationId",
  jobLevel: "jobLevel",
  institution: "institution",
  workExperienceYears: "workExperience",
  joinedYear: "joinedYear",
  province: "province",
  regency: "regency",
  bio: "bio",
  skills: "skills",
  instagram: "instagram",
  github: "github",
  linkedin: "linkedin",
}

// The API answers in English, the form never shows that. A rejected field
// gets one of these instead. Mostly unreachable, since the form checks the
// same rules first; it covers a pick that became unavailable in the meantime
// and a username someone else already has.
const FIELD_MESSAGE: Record<ProfileField, string> = {
  name: "Nama tidak valid. Isi 1 sampai 80 karakter.",
  // Only the API knows whether a username is taken, so this one is reachable.
  username: USERNAME_TAKEN_MESSAGE,
  occupationId: "Pekerjaan ini tidak tersedia lagi. Pilih yang lain.",
  jobLevel: "Pilih salah satu level pekerjaan.",
  institution: "Nama instansi maksimal 100 karakter.",
  workExperience: "Isi dengan angka tahun antara 0 dan 60.",
  joinedYear: "Tahun masuk harus antara 1900 dan 2100.",
  province: "Provinsi tidak valid.",
  regency: "Kota/Kabupaten tidak valid.",
  bio: "Tentang Saya maksimal 480 karakter.",
  skills: "Maksimal 20 skill, masing-masing 1 sampai 50 karakter.",
  instagram: "Isi username saja, tanpa tautan atau spasi.",
  github: "Isi username saja, tanpa tautan atau spasi.",
  linkedin: "Isi username saja, tanpa tautan atau spasi.",
}

function readFieldErrors(error: unknown): ProfileErrors {
  const errors: ProfileErrors = {}
  if (!Array.isArray(error)) return errors
  for (const issue of error) {
    const path =
      typeof issue?.path === "string" ? issue.path.replace(/^\//, "") : ""
    const field = FORM_FIELD_BY_API_PATH[path]
    if (field && !errors[field]) errors[field] = FIELD_MESSAGE[field]
  }
  return errors
}

/**
 * Sends the profile to the API and turns the answer into a result the form
 * can show. Never throws. `data` is the API's `data` on success.
 */
async function sendProfile(
  method: "POST" | "PUT",
  path: string,
  payload: ProfilePayload,
  label: string
): Promise<{ status: "success"; data: unknown } | SaveFailure> {
  let response: Response
  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      headers: {
        "content-type": "application/json",
        cookie: await forwardedCookie(),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    })
  } catch (error) {
    console.error(`[${label}] save failed:`, error)
    return { status: "error", message: API_UNREACHABLE }
  }

  if (response.ok) {
    const body = (await response.json().catch(() => null)) as ApiEnvelope | null
    return { status: "success", data: body?.data }
  }
  if (response.status === 401) return { status: "unauthenticated" }

  if (response.status === 400) {
    const body = (await response.json().catch(() => null)) as ApiEnvelope | null
    const fieldErrors = readFieldErrors(body?.error)
    if (Object.keys(fieldErrors).length > 0) {
      return { status: "invalid", fieldErrors }
    }
  }

  console.error(`[${label}] save failed: HTTP ${response.status}`)
  return { status: "error", message: SAVE_FAILED }
}

/**
 * Saves the profile and marks the member as onboarded (`POST /onboarding`).
 */
export async function saveOnboarding(
  payload: ProfilePayload
): Promise<SaveProfileResult> {
  const result = await sendProfile("POST", "/onboarding", payload, "onboarding")
  return result.status === "success" ? { status: "success" } : result
}

/**
 * Replaces the member's existing profile (`PUT /profile`) and returns it as
 * stored, so the page can show what was really saved.
 */
export async function saveProfile(
  payload: ProfilePayload
): Promise<UpdateProfileApiResult> {
  const result = await sendProfile("PUT", "/profile", payload, "profile")
  if (result.status !== "success") return result

  const profile = result.data as StoredProfile | undefined
  if (!profile) {
    // Saved, but the answer is not the profile we expect: do not pretend.
    console.error("[profile] save answered without a profile")
    return { status: "error", message: SAVE_FAILED }
  }
  return { status: "success", profile }
}

export type UploadAvatarResult =
  | { status: "success"; image: string }
  | { status: "unauthenticated" }
  | { status: "error"; message: string }

/**
 * Uploads a cropped profile photo (`POST /profile/avatar`) and returns the
 * resolved image URL.
 */
export async function uploadAvatar(
  formData: FormData
): Promise<UploadAvatarResult> {
  let response: Response
  try {
    response = await fetch(`${apiUrl}/profile/avatar`, {
      method: "POST",
      headers: {
        cookie: await forwardedCookie(),
      },
      body: formData,
      cache: "no-store",
    })
  } catch (error) {
    console.error("[profile] avatar upload failed:", error)
    return { status: "error", message: API_UNREACHABLE }
  }

  if (response.status === 401) return { status: "unauthenticated" }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: unknown
    } | null
    const message =
      typeof body?.message === "string" && body.message.trim()
        ? body.message
        : "Gagal mengunggah foto profil. Silakan coba lagi."
    console.error(`[profile] avatar upload failed: HTTP ${response.status}`)
    return { status: "error", message }
  }

  const body = (await response.json().catch(() => null)) as ApiEnvelope | null
  const image = (body?.data as { image?: unknown } | undefined)?.image
  if (typeof image !== "string" || !image) {
    console.error("[profile] avatar upload answered without an image URL")
    return {
      status: "error",
      message: "Foto tersimpan, tetapi URL foto tidak diterima.",
    }
  }

  return { status: "success", image }
}
