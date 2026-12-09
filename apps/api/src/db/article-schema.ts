/**
 * Community member articles & categories tables, matching `ArticleItem` in
 * `apps/web/app/_data/content.ts` (shown on `/artikel`).
 */
import { relations } from 'drizzle-orm';
import {
  bigint,
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/mysql-core';
import { user } from './auth-schema';

export const ARTICLE_STATUSES = [
  'published',
  'waiting_acceptance',
  'draft',
  'archived',
] as const;
export type ArticleStatus = (typeof ARTICLE_STATUSES)[number];

export const articleCategories = mysqlTable(
  'article_categories',
  {
    // Unique article category identifier (primary key)
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    // URL-friendly category slug, e.g. "frontend"
    slug: varchar('slug', { length: 100 }).notNull(),
    // Display label shown in filter pills and forms, e.g. "Frontend"
    name: varchar('name', { length: 100 }).notNull(),
    // Position in filter pills and dropdowns, lowest first
    sortOrder: int('sort_order').notNull().default(0),
    // When false the category is hidden from new submissions, but existing articles keep it
    isActive: boolean('is_active').notNull().default(true),
    // Record creation timestamp
    createdAt: timestamp('created_at').defaultNow().notNull(),
    // Record last update timestamp
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    uniqueIndex('article_categories_slug_unique').on(t.slug),
    uniqueIndex('article_categories_name_unique').on(t.name),
  ],
);

export const articles = mysqlTable(
  'articles',
  {
    // Unique article identifier (primary key)
    id: bigint('id', { mode: 'number', unsigned: true })
      .primaryKey()
      .autoincrement(),
    // Article title
    title: varchar('title', { length: 200 }).notNull(),
    // Short summary of the article
    summary: varchar('summary', { length: 500 }).notNull(),
    // External URL to read the article
    url: varchar('url', { length: 500 }).notNull(),
    // Foreign key to `article_categories.id`
    categoryId: bigint('category_id', { mode: 'number', unsigned: true })
      .notNull()
      .references(() => articleCategories.id, { onDelete: 'restrict' }),
    // Display name of the member who wrote the article
    authorName: varchar('author_name', { length: 120 }).notNull(),
    // Publication status: published, waiting_acceptance, draft, archived
    status: mysqlEnum('status', ARTICLE_STATUSES).notNull().default('draft'),
    // Member who submitted this article (null for system/admin-seeded articles)
    userId: varchar('user_id', { length: 36 }).references(() => user.id, {
      onDelete: 'set null',
    }),
    // Record creation timestamp
    createdAt: timestamp('created_at').defaultNow().notNull(),
    // Record last update timestamp
    updatedAt: timestamp('updated_at').defaultNow().onUpdateNow().notNull(),
  },
  (t) => [
    index('articles_category_id_index').on(t.categoryId),
    index('articles_status_index').on(t.status),
    index('articles_user_id_index').on(t.userId),
  ],
);

export const articleCategoryRelations = relations(
  articleCategories,
  ({ many }) => ({
    articles: many(articles),
  }),
);

export const articleRelations = relations(articles, ({ one }) => ({
  category: one(articleCategories, {
    fields: [articles.categoryId],
    references: [articleCategories.id],
  }),
  user: one(user, {
    fields: [articles.userId],
    references: [user.id],
  }),
}));

export type ArticleCategory = typeof articleCategories.$inferSelect;
export type NewArticleCategory = typeof articleCategories.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
