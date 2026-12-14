import "server-only"

import type {
  EventAgendaItem,
  EventCategory,
  EventItem,
  EventPartnerGroup,
  EventSpeaker,
} from "@/app/_data/content"
import { apiUrl } from "@/lib/api-url"

type ApiEvent = {
  slug: string
  title: string
  category: EventCategory
  status: "upcoming" | "completed"
  date: string
  endDate?: string
  startTime?: string
  endTime?: string
  location: string
  address?: string
  isOnline: boolean
  description: string
  longDescription?: string[]
  benefits?: string[]
  notes?: string[]
  speakers?: EventSpeaker[]
  agenda?: EventAgendaItem[]
  partners?: EventPartnerGroup[]
  bannerUrl?: string
  bannerFit?: "cover" | "poster"
  hashtag?: string
  organizer?: string
  fee?: number
  capacity?: number
  requiresVerification?: boolean
  registration?: { label: string; url: string }
}

function formatDateLabel(date: string, endDate?: string): string {
  const formatOne = (iso: string) => {
    const parsed = new Date(`${iso}T00:00:00`)
    if (Number.isNaN(parsed.getTime())) return iso
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(parsed)
  }

  const start = formatOne(date.trim())
  if (endDate && endDate.trim() && endDate.trim() !== date.trim()) {
    const end = formatOne(endDate.trim())
    if (end !== start) return `${start} – ${end}`
  }
  return start
}

function formatTimeLabel(
  startTime?: string,
  endTime?: string
): string | undefined {
  const start = startTime?.trim()
  const end = endTime?.trim()
  if (!start && !end) return undefined
  const fmt = (t: string) => t.replace(":", ".")
  if (start && end) return `${fmt(start)} – ${fmt(end)} WIB`
  if (start) return `${fmt(start)} WIB`
  return `${fmt(end ?? "")} WIB`
}

function toEventItem(item: ApiEvent): EventItem {
  return {
    slug: item.slug,
    title: item.title,
    category: item.category,
    status: item.status,
    date: item.date,
    endDate:
      item.endDate && item.endDate.trim() !== item.date.trim()
        ? item.endDate
        : undefined,
    startTime: item.startTime,
    endTime: item.endTime,
    dateLabel: formatDateLabel(item.date, item.endDate),
    timeLabel: formatTimeLabel(item.startTime, item.endTime),
    location: item.location,
    address: item.address,
    isOnline: item.isOnline,
    description: item.description,
    longDescription: item.longDescription,
    benefits: item.benefits,
    notes: item.notes,
    speakers: item.speakers,
    agenda: item.agenda,
    partners: item.partners,
    banner: item.bannerUrl,
    bannerFit: item.bannerFit,
    hashtag: item.hashtag,
    organizer: item.organizer,
    fee: item.fee,
    capacity: item.capacity,
    requiresVerification: item.requiresVerification,
    registration: item.registration,
  }
}

export async function fetchPublicEvents(): Promise<EventItem[]> {
  try {
    const response = await fetch(`${apiUrl}/events`, {
      cache: "no-store",
    })
    if (!response.ok) return []

    const body = (await response.json()) as { data?: ApiEvent[] }
    if (!Array.isArray(body.data)) return []
    return body.data.map(toEventItem)
  } catch {
    return []
  }
}

export async function fetchPublicEventBySlug(
  slug: string
): Promise<EventItem | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null

  const response = await fetch(`${apiUrl}/events/${slug}`, {
    cache: "no-store",
  })
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`[events] get failed: HTTP ${response.status}`)
  }

  const body = (await response.json()) as { data?: ApiEvent }
  if (!body.data) {
    throw new Error("[events] get answered without an event")
  }
  return toEventItem(body.data)
}
