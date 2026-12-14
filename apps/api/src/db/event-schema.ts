/**
 * Community events & speakers tables, matching `EventItem` in
 * `apps/web/app/_data/content.ts` (e.g. `/events/meetup-web-modern-nextjs`).
 */
import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';
import { user } from './auth-schema';

export const EVENT_CATEGORIES = [
  'Tech Meetup',
  'Workshop',
  'Tech Talk',
  'Sharing Session',
  'Hackathon',
  'Community Gathering',
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export const EVENT_BANNER_FITS = ['cover', 'poster'] as const;
export type EventBannerFit = (typeof EVENT_BANNER_FITS)[number];

export const EVENT_REGISTRATION_STATUSES = [
  'pending_verification',
  'pending_payment',
  'registered',
  'cancelled',
  'attended',
] as const;
export type EventRegistrationStatus =
  (typeof EVENT_REGISTRATION_STATUSES)[number];

export const EVENT_PAYMENT_STATUSES = [
  'pending',
  'paid',
  'failed',
  'expired',
  'refunded',
] as const;
export type EventPaymentStatus = (typeof EVENT_PAYMENT_STATUSES)[number];

export type EventAgendaItem = {
  time: string;
  title: string;
  description?: string;
};

export type EventPartnerGroup = {
  label: string;
  names: string[];
};

export const events = mysqlTable(
  'events',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    // URL slug, e.g. "meetup-web-modern-nextjs"
    slug: varchar('slug', { length: 150 }).notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    category: mysqlEnum('category', EVENT_CATEGORIES).notNull(),
    // ISO date YYYY-MM-DD (first day); status ("upcoming" | "completed") is derived from date/endDate
    date: varchar('date', { length: 10 }).notNull(),
    // ISO date YYYY-MM-DD (last day, multi-day events)
    endDate: varchar('end_date', { length: 10 }),
    // 24-hour clock in WIB (HH:mm)
    startTime: varchar('start_time', { length: 10 }),
    endTime: varchar('end_time', { length: 10 }),
    location: varchar('location', { length: 255 }).notNull(),
    address: varchar('address', { length: 500 }),
    isOnline: boolean('is_online').notNull().default(false),
    description: varchar('description', { length: 500 }).notNull(),
    longDescription: json('long_description').$type<string[]>(),
    benefits: json('benefits').$type<string[]>(),
    notes: json('notes').$type<string[]>(),
    agenda: json('agenda').$type<EventAgendaItem[]>(),
    partners: json('partners').$type<EventPartnerGroup[]>(),
    bannerUrl: varchar('banner_url', { length: 500 }),
    bannerFit: mysqlEnum('banner_fit', EVENT_BANNER_FITS).default('cover'),
    hashtag: varchar('hashtag', { length: 100 }),
    organizer: varchar('organizer', { length: 150 }),
    // Registration fee in IDR. 0 = Gratis; null = unknown or tiered
    fee: int('fee', { unsigned: true }),
    // Maximum number of participants; null = unlimited
    capacity: int('capacity', { unsigned: true }),
    // Whether member registrations require manual admin verification before confirmation
    requiresVerification: boolean('requires_verification')
      .notNull()
      .default(false),
    registrationLabel: varchar('registration_label', { length: 120 }),
    registrationUrl: varchar('registration_url', { length: 500 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    uniqueIndex('events_slug_unique').on(t.slug),
    index('events_date_index').on(t.date),
    index('events_category_index').on(t.category),
  ],
);

/**
 * Pivot table linking events to one or more member speakers (`user`).
 */
export const eventSpeakers = mysqlTable(
  'event_speakers',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    eventId: bigint('event_id', { mode: 'number', unsigned: true })
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    userId: varchar('user_id', { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    // Optional speaker role/title override for this event
    role: varchar('role', { length: 150 }),
    // Optional session/topic covered by this speaker
    topic: varchar('topic', { length: 255 }),
    sortOrder: int('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    uniqueIndex('event_speakers_event_user_unique').on(t.eventId, t.userId),
    index('event_speakers_event_id_index').on(t.eventId),
    index('event_speakers_user_id_index').on(t.userId),
  ],
);

export const eventRelations = relations(events, ({ many }) => ({
  speakers: many(eventSpeakers),
  registrations: many(eventRegistrations),
}));

/**
 * Event registrations table. Only registered & onboarded community members
 * (`user`) can register for an event (no guest registrations).
 */
export const eventRegistrations = mysqlTable(
  'event_registrations',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    eventId: bigint('event_id', { mode: 'number', unsigned: true })
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    userId: varchar('user_id', { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    status: mysqlEnum('status', EVENT_REGISTRATION_STATUSES)
      .notNull()
      .default('registered'),
    // Snapshot of registration fee in IDR at the time of registration (0 = free)
    amount: int('amount', { unsigned: true }).notNull().default(0),
    // Unique check-in / ticket code for the member's registration
    ticketCode: varchar('ticket_code', { length: 32 }).notNull(),
    // Optional note from the member during registration
    notes: varchar('notes', { length: 500 }),
    registeredAt: timestamp('registered_at').defaultNow().notNull(),
    cancelledAt: timestamp('cancelled_at'),
    attendedAt: timestamp('attended_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    uniqueIndex('event_registrations_event_user_unique').on(
      t.eventId,
      t.userId,
    ),
    uniqueIndex('event_registrations_ticket_code_unique').on(t.ticketCode),
    index('event_registrations_event_id_index').on(t.eventId),
    index('event_registrations_user_id_index').on(t.userId),
    index('event_registrations_status_index').on(t.status),
  ],
);

export const eventSpeakerRelations = relations(eventSpeakers, ({ one }) => ({
  event: one(events, {
    fields: [eventSpeakers.eventId],
    references: [events.id],
  }),
  user: one(user, {
    fields: [eventSpeakers.userId],
    references: [user.id],
  }),
}));

export const eventRegistrationRelations = relations(
  eventRegistrations,
  ({ one, many }) => ({
    event: one(events, {
      fields: [eventRegistrations.eventId],
      references: [events.id],
    }),
    user: one(user, {
      fields: [eventRegistrations.userId],
      references: [user.id],
    }),
    payments: many(eventPayments),
  }),
);

/**
 * Payment records for paid event registrations. Supports both payment gateway
 * invoices (`provider`, `externalId`, `paymentUrl`) and manual transfers (`proofUrl`).
 */
export const eventPayments = mysqlTable(
  'event_payments',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    registrationId: bigint('registration_id', {
      mode: 'number',
      unsigned: true,
    })
      .notNull()
      .references(() => eventRegistrations.id, { onDelete: 'cascade' }),
    // Payment amount in IDR
    amount: int('amount', { unsigned: true }).notNull(),
    status: mysqlEnum('status', EVENT_PAYMENT_STATUSES)
      .notNull()
      .default('pending'),
    // e.g. "qris", "bank_transfer", "ewallet", "manual_transfer"
    method: varchar('method', { length: 50 }),
    // e.g. "midtrans", "xendit", "manual"
    provider: varchar('provider', { length: 50 }),
    // Invoice / transaction ID from payment gateway
    externalId: varchar('external_id', { length: 150 }),
    // Hosted checkout / payment link from gateway
    paymentUrl: varchar('payment_url', { length: 500 }),
    // Uploaded transfer receipt URL for manual verification
    proofUrl: varchar('proof_url', { length: 500 }),
    paidAt: timestamp('paid_at'),
    expiredAt: timestamp('expired_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    index('event_payments_registration_id_index').on(t.registrationId),
    index('event_payments_status_index').on(t.status),
    uniqueIndex('event_payments_external_id_unique').on(t.externalId),
  ],
);

export const eventPaymentRelations = relations(eventPayments, ({ one }) => ({
  registration: one(eventRegistrations, {
    fields: [eventPayments.registrationId],
    references: [eventRegistrations.id],
  }),
}));

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type EventSpeaker = typeof eventSpeakers.$inferSelect;
export type NewEventSpeaker = typeof eventSpeakers.$inferInsert;
export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type NewEventRegistration = typeof eventRegistrations.$inferInsert;
export type EventPayment = typeof eventPayments.$inferSelect;
export type NewEventPayment = typeof eventPayments.$inferInsert;
