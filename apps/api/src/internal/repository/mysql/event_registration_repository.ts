import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  type Event,
  type EventRegistrationStatus,
  eventRegistrations,
  events,
} from '@/db/schema';
import type { EventRegistrationEntity } from '@/internal/entity/event_registration_entity';

export type CreateEventRegistrationParams = {
  eventId: number;
  userId: string;
  status: EventRegistrationStatus;
  amount: number;
  ticketCode: string;
  notes?: string;
};

export interface IEventRegistrationRepository {
  findEventBySlug(slug: string): Promise<Event | null>;
  findByEventAndUser(
    eventId: number,
    userId: string,
  ): Promise<EventRegistrationEntity | null>;
  findByIdAndUser(
    id: number,
    userId: string,
  ): Promise<EventRegistrationEntity | null>;
  countActiveRegistrations(eventId: number): Promise<number>;
  createOrReactivate(
    params: CreateEventRegistrationParams,
  ): Promise<EventRegistrationEntity>;
  cancelRegistration(id: number): Promise<EventRegistrationEntity>;
  listByUser(userId: string): Promise<EventRegistrationEntity[]>;
}

const ACTIVE_STATUSES: EventRegistrationStatus[] = [
  'pending_verification',
  'pending_payment',
  'registered',
  'attended',
];

function mapRow(
  row: typeof eventRegistrations.$inferSelect,
  event: Pick<Event, 'slug' | 'title' | 'requiresVerification'>,
): EventRegistrationEntity {
  return {
    id: row.id,
    eventId: row.eventId,
    eventSlug: event.slug,
    eventTitle: event.title,
    userId: row.userId,
    status: row.status,
    amount: row.amount,
    ticketCode: row.ticketCode,
    notes: row.notes ?? undefined,
    requiresVerification: event.requiresVerification,
    registeredAt: row.registeredAt.toISOString(),
    cancelledAt: row.cancelledAt?.toISOString(),
    attendedAt: row.attendedAt?.toISOString(),
  };
}

export class EventRegistrationRepository
  implements IEventRegistrationRepository
{
  async findEventBySlug(slug: string): Promise<Event | null> {
    const [row] = await db
      .select()
      .from(events)
      .where(eq(events.slug, slug))
      .limit(1);
    return row ?? null;
  }

  async findByEventAndUser(
    eventId: number,
    userId: string,
  ): Promise<EventRegistrationEntity | null> {
    const [row] = await db
      .select({
        registration: eventRegistrations,
        eventSlug: events.slug,
        eventTitle: events.title,
        requiresVerification: events.requiresVerification,
      })
      .from(eventRegistrations)
      .innerJoin(events, eq(eventRegistrations.eventId, events.id))
      .where(
        and(
          eq(eventRegistrations.eventId, eventId),
          eq(eventRegistrations.userId, userId),
        ),
      )
      .limit(1);

    if (!row) return null;
    return mapRow(row.registration, {
      slug: row.eventSlug,
      title: row.eventTitle,
      requiresVerification: row.requiresVerification,
    });
  }

  async findByIdAndUser(
    id: number,
    userId: string,
  ): Promise<EventRegistrationEntity | null> {
    const [row] = await db
      .select({
        registration: eventRegistrations,
        eventSlug: events.slug,
        eventTitle: events.title,
        requiresVerification: events.requiresVerification,
      })
      .from(eventRegistrations)
      .innerJoin(events, eq(eventRegistrations.eventId, events.id))
      .where(
        and(
          eq(eventRegistrations.id, id),
          eq(eventRegistrations.userId, userId),
        ),
      )
      .limit(1);

    if (!row) return null;
    return mapRow(row.registration, {
      slug: row.eventSlug,
      title: row.eventTitle,
      requiresVerification: row.requiresVerification,
    });
  }

  async countActiveRegistrations(eventId: number): Promise<number> {
    const [row] = await db
      .select({
        count: sql<number>`count(*)`,
      })
      .from(eventRegistrations)
      .where(
        and(
          eq(eventRegistrations.eventId, eventId),
          inArray(eventRegistrations.status, ACTIVE_STATUSES),
        ),
      );
    return Number(row?.count ?? 0);
  }

  async createOrReactivate(
    params: CreateEventRegistrationParams,
  ): Promise<EventRegistrationEntity> {
    const existing = await this.findByEventAndUser(
      params.eventId,
      params.userId,
    );

    if (existing) {
      await db
        .update(eventRegistrations)
        .set({
          status: params.status,
          amount: params.amount,
          ticketCode: params.ticketCode,
          notes: params.notes ?? null,
          registeredAt: new Date(),
          cancelledAt: null,
          attendedAt: null,
        })
        .where(eq(eventRegistrations.id, existing.id));

      const updated = await this.findByEventAndUser(
        params.eventId,
        params.userId,
      );
      if (!updated) {
        throw new Error('Failed to reload reactivated registration');
      }
      return updated;
    }

    await db.insert(eventRegistrations).values({
      eventId: params.eventId,
      userId: params.userId,
      status: params.status,
      amount: params.amount,
      ticketCode: params.ticketCode,
      notes: params.notes ?? null,
    });

    const created = await this.findByEventAndUser(
      params.eventId,
      params.userId,
    );
    if (!created) {
      throw new Error('Failed to load created registration');
    }
    return created;
  }

  async cancelRegistration(id: number): Promise<EventRegistrationEntity> {
    await db
      .update(eventRegistrations)
      .set({
        status: 'cancelled',
        cancelledAt: new Date(),
      })
      .where(eq(eventRegistrations.id, id));

    const [row] = await db
      .select({
        registration: eventRegistrations,
        eventSlug: events.slug,
        eventTitle: events.title,
        requiresVerification: events.requiresVerification,
      })
      .from(eventRegistrations)
      .innerJoin(events, eq(eventRegistrations.eventId, events.id))
      .where(eq(eventRegistrations.id, id))
      .limit(1);

    if (!row) {
      throw new Error('Failed to reload cancelled registration');
    }
    return mapRow(row.registration, {
      slug: row.eventSlug,
      title: row.eventTitle,
      requiresVerification: row.requiresVerification,
    });
  }

  async listByUser(userId: string): Promise<EventRegistrationEntity[]> {
    const rows = await db
      .select({
        registration: eventRegistrations,
        eventSlug: events.slug,
        eventTitle: events.title,
        requiresVerification: events.requiresVerification,
      })
      .from(eventRegistrations)
      .innerJoin(events, eq(eventRegistrations.eventId, events.id))
      .where(eq(eventRegistrations.userId, userId))
      .orderBy(desc(eventRegistrations.registeredAt));

    return rows.map((row) =>
      mapRow(row.registration, {
        slug: row.eventSlug,
        title: row.eventTitle,
        requiresVerification: row.requiresVerification,
      }),
    );
  }
}
