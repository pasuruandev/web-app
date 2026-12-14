/**
 * Portal Admin tables (Laravel infrastructure + sidebar menu management).
 *
 * Consolidated from `apps/portal-admin/db-migrator-with-drizzle`.
 * The `users` table itself lives in `schema.ts` and is shared with `apps/api`.
 */
import {
  bigint,
  index,
  int,
  longtext,
  mediumtext,
  mysqlTable,
  smallint,
  text,
  timestamp,
  tinyint,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';

export const migrationsTable = mysqlTable('migrations', {
  id: int('id', { unsigned: true }).autoincrement().primaryKey(),
  migration: varchar('migration', { length: 255 }).notNull(),
  batch: int('batch').notNull(),
});

export const passwordResetTokensTable = mysqlTable('password_reset_tokens', {
  email: varchar('email', { length: 255 }).notNull().primaryKey(),
  token: varchar('token', { length: 255 }).notNull(),
  created_at: timestamp('created_at'),
});

export const sessionsTable = mysqlTable(
  'sessions',
  {
    id: varchar('id', { length: 255 }).notNull().primaryKey(),
    user_id: bigint('user_id', { mode: 'number', unsigned: true }),
    ip_address: varchar('ip_address', { length: 45 }),
    user_agent: text('user_agent'),
    payload: longtext('payload').notNull(),
    last_activity: int('last_activity').notNull(),
  },
  (t) => [
    index('sessions_user_id_index').on(t.user_id),
    index('sessions_last_activity_index').on(t.last_activity),
  ],
);

export const cacheTable = mysqlTable(
  'cache',
  {
    key: varchar('key', { length: 255 }).notNull().primaryKey(),
    value: mediumtext('value').notNull(),
    expiration: bigint('expiration', { mode: 'number' }).notNull(),
  },
  (t) => [index('cache_expiration_index').on(t.expiration)],
);

export const cacheLocksTable = mysqlTable(
  'cache_locks',
  {
    key: varchar('key', { length: 255 }).notNull().primaryKey(),
    owner: varchar('owner', { length: 255 }).notNull(),
    expiration: bigint('expiration', { mode: 'number' }).notNull(),
  },
  (t) => [index('cache_locks_expiration_index').on(t.expiration)],
);

export const jobsTable = mysqlTable(
  'jobs',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .autoincrement()
      .primaryKey(),
    queue: varchar('queue', { length: 255 }).notNull(),
    payload: longtext('payload').notNull(),
    attempts: smallint('attempts', { unsigned: true }).notNull(),
    reserved_at: int('reserved_at', { unsigned: true }),
    available_at: int('available_at', { unsigned: true }).notNull(),
    created_at: int('created_at', { unsigned: true }).notNull(),
  },
  (t) => [index('jobs_queue_index').on(t.queue)],
);

export const jobBatchesTable = mysqlTable('job_batches', {
  id: varchar('id', { length: 255 }).notNull().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  total_jobs: int('total_jobs').notNull(),
  pending_jobs: int('pending_jobs').notNull(),
  failed_jobs: int('failed_jobs').notNull(),
  failed_job_ids: longtext('failed_job_ids').notNull(),
  options: mediumtext('options'),
  cancelled_at: int('cancelled_at'),
  created_at: int('created_at').notNull(),
  finished_at: int('finished_at'),
});

export const failedJobsTable = mysqlTable(
  'failed_jobs',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .autoincrement()
      .primaryKey(),
    uuid: varchar('uuid', { length: 255 }).notNull(),
    connection: varchar('connection', { length: 255 }).notNull(),
    queue: varchar('queue', { length: 255 }).notNull(),
    payload: longtext('payload').notNull(),
    exception: longtext('exception').notNull(),
    failed_at: timestamp('failed_at').notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('failed_jobs_uuid_unique').on(t.uuid),
    index('failed_jobs_connection_queue_failed_at_index').on(
      t.connection,
      t.queue,
      t.failed_at,
    ),
  ],
);

export const sidebarMenuAccessesTable = mysqlTable(
  'sidebar_menu_accesses',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .autoincrement()
      .primaryKey(),
    sidebar_menu_id: bigint('sidebar_menu_id', {
      mode: 'number',
      unsigned: true,
    }).notNull(),
    // 1=Superadmin,2=Pimpinan,3=Bendahara,4=Wali Murid,5=Staff
    access_type: tinyint('access_type').notNull(),
    created_by: bigint('created_by', { mode: 'number', unsigned: true }),
    created_at: timestamp('created_at'),
  },
  (t) => [
    uniqueIndex('sidebar_menu_accesses_sidebar_menu_id_access_type_unique').on(
      t.sidebar_menu_id,
      t.access_type,
    ),
    index('sidebar_menu_accesses_sidebar_menu_id_index').on(t.sidebar_menu_id),
  ],
);

export const sidebarMenuGroupsTable = mysqlTable(
  'sidebar_menu_groups',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .autoincrement()
      .primaryKey(),
    key: varchar('key', { length: 50 }).notNull(),
    label: varchar('label', { length: 100 }).notNull(),
    color: varchar('color', { length: 50 }).notNull().default('blue'),
    sort_order: smallint('sort_order').notNull().default(0),
    created_at: timestamp('created_at'),
    updated_at: timestamp('updated_at'),
  },
  (t) => [uniqueIndex('sidebar_menu_groups_key_unique').on(t.key)],
);

export const sidebarMenusTable = mysqlTable(
  'sidebar_menus',
  {
    id: bigint('id', { mode: 'number', unsigned: true })
      .autoincrement()
      .primaryKey(),
    // Self-referencing, max 1 level deep
    parent_id: bigint('parent_id', { mode: 'number', unsigned: true }),
    label: varchar('label', { length: 255 }).notNull(),
    // Laravel named route, e.g. admin.dashboard
    route_name: varchar('route_name', { length: 255 }),
    // Direct URL path override (e.g. /dashboard, /reports)
    href: varchar('href', { length: 255 }),
    // Icon blade include path
    icon: varchar('icon', { length: 255 }),
    // utama|lembaga|keuangan|bendahara
    group: varchar('group', { length: 50 }).notNull(),
    sort_order: smallint('sort_order').notNull().default(0),
    is_active: tinyint('is_active').notNull().default(1),
    created_by: bigint('created_by', { mode: 'number', unsigned: true }),
    updated_by: bigint('updated_by', { mode: 'number', unsigned: true }),
    deleted_by: bigint('deleted_by', { mode: 'number', unsigned: true }),
    created_at: timestamp('created_at'),
    updated_at: timestamp('updated_at'),
    deleted_at: timestamp('deleted_at'),
  },
  (t) => [
    index('sidebar_menus_parent_id_index').on(t.parent_id),
    index('sidebar_menus_group_sort_order_index').on(t.group, t.sort_order),
  ],
);
