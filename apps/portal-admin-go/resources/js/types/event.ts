import type { PaginationLink } from './user';

export type EventStatus = 'upcoming' | 'completed';
export type EventBannerFit = 'cover' | 'poster';

export interface EventSpeaker {
    id: number;
    event_id: number;
    user_id: string;
    name: string;
    email: string;
    image: string | null;
    username: string | null;
    role: string | null;
    topic: string | null;
    sort_order: number;
}

export interface SpeakerMemberOption {
    id: string;
    name: string;
    email: string;
    image: string | null;
    username: string | null;
    occupation_name: string | null;
    institution: string | null;
    is_mentor: boolean;
}

export interface EventAgendaItem {
    time: string;
    title: string;
    description?: string;
}

export interface EventPartnerGroup {
    label: string;
    names: string[];
}

export interface EventItem {
    id: number;
    slug: string;
    title: string;
    category: string;
    status: EventStatus;
    date: string;
    end_date: string | null;
    start_time: string | null;
    end_time: string | null;
    location: string;
    address: string | null;
    is_online: boolean;
    description: string;
    long_description: string | null;
    benefits: string[] | string | null;
    notes: string | null;
    speakers: EventSpeaker[];
    agenda: string | null;
    partners: string | null;
    banner_url: string | null;
    banner_fit: EventBannerFit | null;
    hashtag: string | null;
    organizer: string | null;
    fee: number | null;
    requires_verification: boolean;
    registration_label: string | null;
    registration_url: string | null;
    created_at: string;
    updated_at: string;
}

export interface EventOption {
    value: string;
    label: string;
}

export interface EventFilters {
    keywords: string;
    category: string;
    status: string;
}

export interface PaginatedEvents {
    data: EventItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}

export function formatEventDate(dateStr: string, endDateStr?: string | null): string {
    const formatOne = (iso: string) => {
        const parsed = new Date(`${iso}T00:00:00`);
        if (Number.isNaN(parsed.getTime())) return iso;
        return new Intl.DateTimeFormat('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(parsed);
    };

    const start = formatOne(dateStr);
    if (endDateStr && endDateStr.trim() && endDateStr !== dateStr) {
        return `${start} – ${formatOne(endDateStr)}`;
    }
    return start;
}

export function formatEventTime(startTime?: string | null, endTime?: string | null): string | null {
    const start = startTime?.trim();
    const end = endTime?.trim();
    if (!start && !end) return null;
    const fmt = (t: string) => t.replace(':', '.');
    if (start && end) return `${fmt(start)} – ${fmt(end)} WIB`;
    if (start) return `${fmt(start)} WIB`;
    return `${fmt(end ?? '')} WIB`;
}

export function parseJsonValue<T>(raw: unknown, fallback: T): T {
    if (raw === null || raw === undefined) return fallback;
    if (typeof raw !== 'string') return raw as T;
    const trimmed = raw.trim();
    if (!trimmed) return fallback;
    try {
        return JSON.parse(trimmed) as T;
    } catch {
        return fallback;
    }
}
