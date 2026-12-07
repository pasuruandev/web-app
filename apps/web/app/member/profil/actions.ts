"use server"

import { revalidatePath } from "next/cache"

import {
  fetchOccupations,
  fetchRegions,
  saveProfile,
  uploadAvatar,
  type UpdateProfileApiResult,
  type UploadAvatarResult,
} from "@/lib/profile-api"
import type { Occupation, ProfilePayload, Region } from "@/lib/profile"

export type UpdateProfileResult = UpdateProfileApiResult

/**
 * Saves the member's edited profile (`PUT /profile` on the API).
 *
 * Nothing is trusted here. Who the member is comes from the session cookie
 * the API reads, never from `payload`, and the API validates every field
 * again, so a call that skips the form still cannot store anything the form
 * would refuse. This only forwards the request and turns the answer into a
 * result the form can show.
 */
export async function updateProfile(
  payload: ProfilePayload
): Promise<UpdateProfileResult> {
  const result = await saveProfile(payload)
  if (result.status === "success") {
    revalidatePath("/")
    revalidatePath("/profile", "layout")
  }
  return result
}

/**
 * Options of the "Pekerjaan" dropdown on Update Profil. A Server Action
 * because the Update page renders in the browser and cannot call the API
 * with the member's cookies itself. `null` when they could not be loaded.
 */
export async function getOccupations(): Promise<Occupation[] | null> {
  return fetchOccupations()
}

/**
 * Options of the "Provinsi" and "Kota/Kabupaten" dropdowns on Update Profil,
 * loaded the same way as `getOccupations`. `null` when they could not be
 * loaded.
 */
export async function getRegions(): Promise<Region[] | null> {
  return fetchRegions()
}

/**
 * Uploads the member's cropped profile photo (`POST /profile/avatar` on the
 * API) to RustFS S3 and updates `user.image`.
 */
export async function uploadProfileAvatar(
  formData: FormData
): Promise<UploadAvatarResult> {
  const result = await uploadAvatar(formData)
  if (result.status === "success") {
    revalidatePath("/")
    revalidatePath("/profile", "layout")
  }
  return result
}
