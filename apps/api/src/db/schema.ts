import type { AnyMySqlColumn } from 'drizzle-orm/mysql-core';
import {
  bigint,
  int,
  mysqlTable,
  timestamp,
  tinyint,
  varchar,
} from 'drizzle-orm/mysql-core';

export const users = mysqlTable('users', {
  // Unique user identifier (primary key)
  id: bigint('id', { mode: 'number' }).primaryKey().autoincrement(),

  // Full name of the user
  name: varchar('name', { length: 255 }).notNull(),

  // Unique email address used for authentication
  email: varchar('email', { length: 255 }).notNull().unique(),

  // Timestamp when the user email was verified
  emailVerifiedAt: timestamp('email_verified_at'),

  // Hashed password for authentication
  password: varchar('password', { length: 255 }).notNull(),

  // Token for remember-me session persistent authentication
  rememberToken: varchar('remember_token', { length: 100 }),

  // Access role level (1: Super Admin, 2: Admin, 3: User)
  roleAccess: int('role_access').notNull().default(3),

  // Whether the user account is active (1: active, 0: inactive)
  isActive: tinyint('is_active').notNull().default(1),

  // Audit user who created this record
  createdBy: bigint('created_by', { mode: 'number' }).references(
    (): AnyMySqlColumn => users.id,
  ),

  // Record creation timestamp
  createdAt: timestamp('created_at').defaultNow().notNull(),

  // Audit user who last updated this record
  updatedBy: bigint('updated_by', { mode: 'number' }).references(
    (): AnyMySqlColumn => users.id,
  ),

  // Record last update timestamp
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),

  // Audit user who soft-deleted this record
  deletedBy: bigint('deleted_by', { mode: 'number' }).references(
    (): AnyMySqlColumn => users.id,
  ),

  // Soft delete timestamp
  deletedAt: timestamp('deleted_at'),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// Community member articles table
export * from './article-schema';
// Community member articles table
export * from './article-schema';
// Better Auth tables (Google sign-in for the web app)
export * from './auth-schema';
// Community events table
export * from './event-schema';
// Portal admin tables (Laravel infrastructure + sidebar menus)
export * from './portal-admin-schema';
// Member profile tables (occupations lookup + profiles)
export * from './profile-schema';
// Open source tools table
export * from './tool-schema';
