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
}));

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

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type EventSpeaker = typeof eventSpeakers.$inferSelect;
export type NewEventSpeaker = typeof eventSpeakers.$inferInsert;
