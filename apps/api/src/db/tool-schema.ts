/**
 * Community recommended open source tools & categories tables, matching
 * `OpenSourceTool` in `apps/web/app/_data/content.ts` (shown on `/tools`
 * and the landing page).
 */
import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  index,
  int,
  json,
  mysqlTable,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';
import { user } from './auth-schema';

export const toolCategories = mysqlTable(
  'tool_categories',
  {
    // Unique tool category identifier (primary key)
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    // URL-friendly category slug, e.g. "data-ai"
    slug: varchar('slug', { length: 100 }).notNull(),
    // Display label shown in filter pills and forms, e.g. "Data & AI"
    name: varchar('name', { length: 100 }).notNull(),
    // Position in filter pills and dropdowns, lowest first
    sortOrder: int('sort_order').notNull().default(0),
    // When false the category is hidden from new submissions, but existing tools keep it
    isActive: boolean('is_active').notNull().default(true),
    // Record creation timestamp
    createdAt: timestamp('created_at').defaultNow().notNull(),
    // Record last update timestamp
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    uniqueIndex('tool_categories_slug_unique').on(t.slug),
    uniqueIndex('tool_categories_name_unique').on(t.name),
  ],
);

export const tools = mysqlTable(
  'tools',
  {
    // Unique tool identifier (primary key)
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    // URL slug, e.g. "vscodium"
    slug: varchar('slug', { length: 150 }).notNull(),
    // Display name of the tool
    name: varchar('name', { length: 120 }).notNull(),
    // Short description (one or two sentences)
    description: varchar('description', { length: 500 }).notNull(),
    // Foreign key to `tool_categories.id`
    categoryId: bigint('category_id', { mode: 'number', unsigned: true })
      .notNull()
      .references(() => toolCategories.id, { onDelete: 'restrict' }),
    // Official website URL
    url: varchar('url', { length: 500 }).notNull(),
    // Main license, as an SPDX id where one exists (e.g. "MIT", "GPL-2.0")
    license: varchar('license', { length: 100 }).notNull(),
    // Source code repository URL
    repoUrl: varchar('repo_url', { length: 500 }).notNull(),
    // What members use it for, shown in the detail popup (2-4 items)
    useCases: json('use_cases').$type<string[]>().notNull(),
    // Whether the tool is highlighted in the landing page section
    featured: boolean('featured').notNull().default(false),
    // Member who submitted this tool (null for system/admin-seeded tools)
    userId: varchar('user_id', { length: 36 }).references(() => user.id, {
      onDelete: 'set null',
    }),
    // Record creation timestamp
    createdAt: timestamp('created_at').defaultNow().notNull(),
    // Record last update timestamp
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    uniqueIndex('tools_slug_unique').on(t.slug),
    index('tools_category_id_index').on(t.categoryId),
    index('tools_featured_index').on(t.featured),
    index('tools_user_id_index').on(t.userId),
  ],
);

export const toolCategoryRelations = relations(toolCategories, ({ many }) => ({
  tools: many(tools),
}));

export const toolRelations = relations(tools, ({ one }) => ({
  category: one(toolCategories, {
    fields: [tools.categoryId],
    references: [toolCategories.id],
  }),
  user: one(user, {
    fields: [tools.userId],
    references: [user.id],
  }),
}));

export type ToolCategory = typeof toolCategories.$inferSelect;
export type NewToolCategory = typeof toolCategories.$inferInsert;
export type Tool = typeof tools.$inferSelect;
export type NewTool = typeof tools.$inferInsert;
