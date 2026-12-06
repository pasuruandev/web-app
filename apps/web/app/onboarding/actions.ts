"use server"

import {
  fetchUsernameCheck,
  saveOnboarding,
  uploadAvatar,
  type SaveProfileResult,
  type UploadAvatarResult,
} from "@/lib/profile-api"
import type { ProfilePayload, UsernameCheck } from "@/lib/profile"

export type CompleteOnboardingResult = SaveProfileResult

/**
 * Finishes the onboarding: sends the member's profile to the API, which
 * saves it and marks the account as onboarded in one step.
 *
 * Nothing is trusted here. Who the member is comes from the session cookie
 * the API reads, never from `payload`, and the API validates every field
 * again. This only forwards the request and turns the answer into a result
 * the form can show.
 */
export async function completeOnboarding(
  payload: ProfilePayload
): Promise<CompleteOnboardingResult> {
  return saveOnboarding(payload)
}

/**
 * Asks whether `username` is free, so the first step can say so before the
 * member fills in the second one. Only a hint: `completeOnboarding` checks
 * again, and the API's answer there is the one that counts.
 */
export async function checkUsername(username: string): Promise<UsernameCheck> {
  return fetchUsernameCheck(username)
}

/**
 * Uploads the member's cropped profile photo during onboarding.
 */
export async function uploadOnboardingAvatar(
  formData: FormData
): Promise<UploadAvatarResult> {
  return uploadAvatar(formData)
}
