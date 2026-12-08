/**
 * Member profile tables, filled in by the web onboarding (`apps/web/app/onboarding`).
 *
 * - `occupations` is a lookup table behind the "Pekerjaan" dropdown, so the
 *   options can be added, renamed, reordered or retired by editing rows
 *   instead of shipping a code change.
 * - `profiles` holds one row per Better Auth `user`.
 *
 * The member's name is not stored here: it already lives in `user.name`
 * (from Google sign-in), and keeping a second copy would let the two drift.
 *
 * Column lengths mirror `MAX_LENGTH` in `apps/web/app/onboarding/_lib/profile.ts`.
 */
import { relations } from 'drizzle-orm';
import {
  boolean,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  smallint,
  timestamp,
  tinyint,
  varchar,
} from 'drizzle-orm/mysql-core';
import { user } from './auth-schema';

/**
 * Seniority behind the "Level Pekerjaan" dropdown. Fixed set, so it is a
 * column enum rather than a lookup table like `occupations`. Keep it in sync
 * with `JOB_LEVEL_OPTIONS` in `apps/web/lib/profile.ts`.
 */
export const JOB_LEVELS = ['junior', 'medior', 'senior'] as const;
export type JobLevel = (typeof JOB_LEVELS)[number];

export const occupations = mysqlTable('occupations', {
  // Unique occupation identifier (primary key)
  id: int('id').primaryKey().autoincrement(),
  // Label shown in the "Pekerjaan" dropdown, e.g. "Mahasiswa"
  name: varchar('name', { length: 100 }).notNull().unique(),
  // Position in the dropdown, lowest first (keeps "Lainnya" at the bottom)
  sortOrder: int('sort_order').notNull().default(0),
  // When false the option is hidden from the dropdown, but profiles that already use it keep it
  isActive: boolean('is_active').notNull().default(true),
  // Record creation timestamp
  createdAt: timestamp('created_at').defaultNow().notNull(),
  // Record last update timestamp
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const profiles = mysqlTable('profiles', {
  // Owner of the profile (Better Auth user id). Also the primary key: one profile per user
  userId: varchar('user_id', { length: 36 })
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  // Public handle, unique across members: 3-30 lowercase letters, digits or "_", no "@". NULL only for profiles saved before this field existed
  username: varchar('username', { length: 30 }).unique(),
  // Selected occupation. Rows in use cannot be deleted from `occupations`, deactivate them instead
  occupationId: int('occupation_id')
    .notNull()
    .references(() => occupations.id, { onDelete: 'restrict' }),
  // Seniority: junior (incl. fresh graduate), medior or senior. NULL only for profiles saved before this field existed
  jobLevel: mysqlEnum('job_level', JOB_LEVELS),
  // Company, campus or school name
  institution: varchar('institution', { length: 100 }),
  // Years of work experience (whole years)
  workExperienceYears: tinyint('work_experience_years', { unsigned: true }),
  // Province of residence, one of the 38 Indonesian provinces
  province: varchar('province', { length: 60 }).notNull(),
  // City or regency (kota/kabupaten) of residence
  regency: varchar('regency', { length: 60 }).notNull(),
  // Short self-introduction
  bio: varchar('bio', { length: 480 }),
  // Technical or domain skills (e.g. ["Laravel", "MySQL"])
  skills: json('skills').$type<string[]>(),
  // Instagram username only, no "@" and no URL
  instagram: varchar('instagram', { length: 60 }),
  // GitHub username only, no "@" and no URL
  github: varchar('github', { length: 60 }),
  // LinkedIn username only, no "@" and no URL
  linkedin: varchar('linkedin', { length: 60 }),
  // Year the member joined the community (e.g. 2024)
  joinedYear: smallint('joined_year', { unsigned: true }),
  // Record creation timestamp
  createdAt: timestamp('created_at').defaultNow().notNull(),
  // Record last update timestamp
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
});

export const occupationRelations = relations(occupations, ({ many }) => ({
  profiles: many(profiles),
}));

export const profileRelations = relations(profiles, ({ one }) => ({
  user: one(user, {
    fields: [profiles.userId],
    references: [user.id],
  }),
  occupation: one(occupations, {
    fields: [profiles.occupationId],
    references: [occupations.id],
  }),
}));

export type Occupation = typeof occupations.$inferSelect;
export type NewOccupation = typeof occupations.$inferInsert;
export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
