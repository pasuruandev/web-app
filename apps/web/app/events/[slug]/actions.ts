"use server"

import { revalidatePath } from "next/cache"
import { getMember } from "@/lib/dal"
import {
  registerForEvent,
  type EventRegistration,
} from "@/lib/event-registrations"
import type { ProfileErrors, ProfilePayload } from "@/lib/profile"
import { saveProfile } from "@/lib/profile-api"

export type RegisterEventActionResult =
  | { status: "success"; registration: EventRegistration }
  | { status: "unauthenticated" }
  | { status: "not_onboarded" }
  | {
      status: "profile_error"
      fieldErrors: ProfileErrors
      message: string
    }
  | { status: "error"; message: string }

export async function registerEventAction(
  slug: string,
  input?: {
    profile?: ProfilePayload
    notes?: string
  }
): Promise<RegisterEventActionResult> {
  const member = await getMember()
  if (!member) {
    return { status: "unauthenticated" }
  }
  if (!member.isOnboard) {
    return { status: "not_onboarded" }
  }

  if (!input?.notes?.trim()) {
    return {
      status: "profile_error",
      fieldErrors: {},
      message: "Alasan mengikuti event ini wajib diisi.",
    }
  }

  if (input?.profile) {
    const profileResult = await saveProfile(input.profile)
    if (profileResult.status === "unauthenticated") {
      return { status: "unauthenticated" }
    }
    if (profileResult.status === "invalid") {
      return {
        status: "profile_error",
        fieldErrors: profileResult.fieldErrors,
        message: "Periksa kembali data profilmu.",
      }
    }
    if (profileResult.status === "error") {
      return {
        status: "profile_error",
        fieldErrors: {},
        message: profileResult.message,
      }
    }
    revalidatePath("/")
    revalidatePath("/profile", "layout")
  }

  const result = await registerForEvent(slug, input?.notes)
  if (result.status === "unauthorized") {
    return { status: "unauthenticated" }
  }
  if (result.status === "forbidden") {
    return { status: "not_onboarded" }
  }
  if (result.status === "error") {
    return { status: "error", message: result.message }
  }

  revalidatePath(`/events/${slug}`)
  revalidatePath("/member/tiket")

  return { status: "success", registration: result.registration }
}
