import "server-only"

import { headers } from "next/headers"
import { apiUrl } from "@/lib/api-url"

export type EventRegistrationStatus =
  | "pending_verification"
  | "pending_payment"
  | "registered"
  | "cancelled"
  | "attended"

export type EventRegistration = {
  id: number
  eventId: number
  eventSlug: string
  eventTitle: string
  userId: string
  status: EventRegistrationStatus
  amount: number
  ticketCode: string
  notes?: string
  requiresVerification: boolean
  registeredAt: string
  cancelledAt?: string
  attendedAt?: string
}

export type RegisterEventResult =
  | { status: "success"; registration: EventRegistration }
  | { status: "unauthorized" }
  | { status: "forbidden"; message: string }
  | { status: "error"; message: string }

type ApiEnvelope<T> = {
  data?: T
  message?: string
}

async function forwardedCookie() {
  return (await headers()).get("cookie") ?? ""
}

export async function fetchMyEventRegistration(
  slug: string
): Promise<EventRegistration | null> {
  try {
    const response = await fetch(
      `${apiUrl}/events/${encodeURIComponent(slug)}/registration/me`,
      {
        headers: { cookie: await forwardedCookie() },
        cache: "no-store",
      }
    )
    if (!response.ok) return null
    const body =
      (await response.json()) as ApiEnvelope<EventRegistration | null>
    return body.data ?? null
  } catch {
    return null
  }
}

export async function fetchMyEventRegistrations(): Promise<
  EventRegistration[] | null
> {
  try {
    const response = await fetch(`${apiUrl}/event-registrations/me`, {
      headers: { cookie: await forwardedCookie() },
      cache: "no-store",
    })
    if (response.status === 401) return null
    if (!response.ok) return []
    const body = (await response.json()) as ApiEnvelope<EventRegistration[]>
    return Array.isArray(body.data) ? body.data : []
  } catch {
    return null
  }
}

export async function registerForEvent(
  slug: string,
  notes?: string
): Promise<RegisterEventResult> {
  try {
    const response = await fetch(
      `${apiUrl}/events/${encodeURIComponent(slug)}/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: await forwardedCookie(),
        },
        body: JSON.stringify(notes ? { notes } : {}),
        cache: "no-store",
      }
    )

    const body = (await response
      .json()
      .catch(() => ({}))) as ApiEnvelope<EventRegistration>

    if (response.status === 401) {
      return { status: "unauthorized" }
    }
    if (response.status === 403) {
      return {
        status: "forbidden",
        message:
          body.message ||
          "Lengkapi profil member terlebih dahulu sebelum mendaftar event.",
      }
    }
    if (!response.ok || !body.data) {
      return {
        status: "error",
        message: body.message || "Gagal mendaftar event. Silakan coba lagi.",
      }
    }

    return { status: "success", registration: body.data }
  } catch {
    return {
      status: "error",
      message: "Tidak dapat terhubung ke server. Silakan coba lagi.",
    }
  }
}

export async function cancelEventRegistration(
  registrationId: string
): Promise<RegisterEventResult> {
  try {
    const response = await fetch(
      `${apiUrl}/event-registrations/${encodeURIComponent(registrationId)}/cancel`,
      {
        method: "POST",
        headers: {
          cookie: await forwardedCookie(),
        },
        cache: "no-store",
      }
    )

    const body = (await response
      .json()
      .catch(() => ({}))) as ApiEnvelope<EventRegistration>

    if (response.status === 401) {
      return { status: "unauthorized" }
    }
    if (!response.ok || !body.data) {
      return {
        status: "error",
        message:
          body.message || "Gagal membatalkan pendaftaran. Silakan coba lagi.",
      }
    }

    return { status: "success", registration: body.data }
  } catch {
    return {
      status: "error",
      message: "Tidak dapat terhubung ke server. Silakan coba lagi.",
    }
  }
}
