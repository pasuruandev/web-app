import { S3Client } from 'bun';
import { asc, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import {
  type Event,
  type EventStatus,
  eventSpeakers,
  events,
  occupations,
  profiles,
  user,
} from '@/db/schema';
import type {
  PublicEventEntity,
  PublicEventSpeaker,
} from '@/internal/entity/public_event_entity';
import { resolveAvatarUrl } from '@/lib/s3';

export interface IPublicEventRepository {
  listAll(): Promise<PublicEventEntity[]>;
  findBySlug(slug: string): Promise<PublicEventEntity | null>;
}

const s3Client =
  process.env.AWS_BUCKET &&
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY
    ? new S3Client({
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        region: process.env.AWS_DEFAULT_REGION || 'us-east-1',
        endpoint: process.env.AWS_ENDPOINT,
        bucket: process.env.AWS_BUCKET,
      })
    : null;

function resolveBannerUrl(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  let key: string | null = null;
  if (trimmed.startsWith('event-banners/')) {
    key = trimmed;
  } else {
    const marker = '/event-banners/';
    const idx = trimmed.indexOf(marker);
    if (idx !== -1) {
      key = `event-banners/${trimmed.slice(idx + marker.length)}`;
    }
  }

  if (key && s3Client) {
    return s3Client.presign(key, { expiresIn: 900 });
  }
  return trimmed;
}

function deriveStatus(date: string, endDate: string | null): EventStatus {
  const today = new Date().toISOString().slice(0, 10);
  const compareDate = endDate?.trim() || date.trim();
  return compareDate >= today ? 'upcoming' : 'completed';
}

function mapEventRow(
  row: Event,
  speakers: PublicEventSpeaker[],
): PublicEventEntity {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    status: deriveStatus(row.date, row.endDate),
    date: row.date,
    endDate: row.endDate ?? undefined,
    startTime: row.startTime ?? undefined,
    endTime: row.endTime ?? undefined,
    location: row.location,
    address: row.address ?? undefined,
    isOnline: row.isOnline,
    description: row.description,
    longDescription: row.longDescription ?? undefined,
    benefits: row.benefits ?? undefined,
    notes: row.notes ?? undefined,
    speakers: speakers.length > 0 ? speakers : undefined,
    agenda: row.agenda ?? undefined,
    partners: row.partners ?? undefined,
    bannerUrl: resolveBannerUrl(row.bannerUrl),
    bannerFit: row.bannerFit ?? undefined,
    hashtag: row.hashtag ?? undefined,
    organizer: row.organizer ?? undefined,
    fee: row.fee ?? undefined,
    capacity: row.capacity ?? undefined,
    requiresVerification: row.requiresVerification,
    registration: row.registrationUrl
      ? {
          label: row.registrationLabel || 'Daftar Sekarang',
          url: row.registrationUrl,
        }
      : undefined,
  };
}

export class PublicEventRepository implements IPublicEventRepository {
  async listAll(): Promise<PublicEventEntity[]> {
    const rows = await db
      .select()
      .from(events)
      .orderBy(desc(events.date), desc(events.id));

    if (rows.length === 0) return [];

    const eventIds = rows.map((row) => row.id);
    const speakersByEvent = await this.loadSpeakersForEvents(eventIds);

    return rows.map((row) =>
      mapEventRow(row, speakersByEvent.get(row.id) ?? []),
    );
  }

  async findBySlug(slug: string): Promise<PublicEventEntity | null> {
    const [row] = await db
      .select()
      .from(events)
      .where(eq(events.slug, slug))
      .limit(1);

    if (!row) return null;

    const speakersByEvent = await this.loadSpeakersForEvents([row.id]);
    return mapEventRow(row, speakersByEvent.get(row.id) ?? []);
  }

  private async loadSpeakersForEvents(
    eventIds: number[],
  ): Promise<Map<number, PublicEventSpeaker[]>> {
    const result = new Map<number, PublicEventSpeaker[]>();
    if (eventIds.length === 0) return result;

    const speakerRows = await db
      .select({
        eventId: eventSpeakers.eventId,
        name: user.name,
        image: user.image,
        username: profiles.username,
        speakerRole: eventSpeakers.role,
        topic: eventSpeakers.topic,
        occupationName: occupations.name,
        institution: profiles.institution,
      })
      .from(eventSpeakers)
      .innerJoin(user, eq(eventSpeakers.userId, user.id))
      .leftJoin(profiles, eq(user.id, profiles.userId))
      .leftJoin(occupations, eq(profiles.occupationId, occupations.id))
      .where(inArray(eventSpeakers.eventId, eventIds))
      .orderBy(asc(eventSpeakers.sortOrder), asc(eventSpeakers.id));

    for (const row of speakerRows) {
      const list = result.get(row.eventId) ?? [];
      const fallbackRole =
        row.occupationName && row.institution
          ? `${row.occupationName} · ${row.institution}`
          : (row.occupationName ?? row.institution ?? 'Pemateri');
      list.push({
        name: row.name,
        role: row.speakerRole?.trim() || fallbackRole,
        topic: row.topic?.trim() || undefined,
        image: resolveAvatarUrl(row.image) ?? undefined,
        username: row.username?.trim() || undefined,
      });
      result.set(row.eventId, list);
    }

    return result;
  }
}
