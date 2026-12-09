import { type Static, t } from 'elysia';
import { ARTICLE_STATUSES, type ArticleStatus } from '@/db/article-schema';

export interface ArticleCategoryEntity {
  id: number;
  slug: string;
  name: string;
}

export interface ArticleEntity {
  id: number;
  title: string;
  summary: string;
  url: string;
  category: string;
  categorySlug: string;
  categoryId: number;
  authorName: string;
  authorUsername: string | null;
  authorImage: string | null;
  status: ArticleStatus;
  userId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ArticleCatalogEntity {
  categories: ArticleCategoryEntity[];
  articles: ArticleEntity[];
}

export const ArticleIdParamsSchema = t.Object({
  id: t.String({ pattern: '^[1-9]\\d*$' }),
});

const ArticleStatusSchema = t.Union(
  ARTICLE_STATUSES.map((status) => t.Literal(status)),
);

export const ArticleListQuerySchema = t.Object({
  category: t.Optional(t.String({ minLength: 1, maxLength: 100 })),
  status: t.Optional(ArticleStatusSchema),
});

export const CreateArticleSchema = t.Object({
  title: t.String({ minLength: 3, maxLength: 200 }),
  summary: t.String({ minLength: 10, maxLength: 500 }),
  url: t.String({ minLength: 1, maxLength: 500, format: 'uri' }),
  categoryId: t.Integer({ minimum: 1 }),
  authorName: t.Optional(t.String({ minLength: 1, maxLength: 120 })),
  status: t.Optional(ArticleStatusSchema),
});

export const UpdateArticleSchema = t.Object({
  title: t.Optional(t.String({ minLength: 3, maxLength: 200 })),
  summary: t.Optional(t.String({ minLength: 10, maxLength: 500 })),
  url: t.Optional(t.String({ minLength: 1, maxLength: 500, format: 'uri' })),
  categoryId: t.Optional(t.Integer({ minimum: 1 })),
  authorName: t.Optional(t.String({ minLength: 1, maxLength: 120 })),
  status: t.Optional(ArticleStatusSchema),
});

export type CreateArticleInput = Static<typeof CreateArticleSchema>;
export type UpdateArticleInput = Static<typeof UpdateArticleSchema>;
