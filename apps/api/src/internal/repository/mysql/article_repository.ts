import { and, asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import type { ArticleStatus } from '@/db/article-schema';
import { articleCategories, articles, profiles, user } from '@/db/schema';
import type {
  ArticleCatalogEntity,
  ArticleEntity,
} from '@/internal/entity/article_entity';
import { resolveAvatarUrl } from '@/lib/s3';

export interface CreateArticleRecord {
  title: string;
  summary: string;
  url: string;
  categoryId: number;
  authorName: string;
  status: ArticleStatus;
  userId: string;
}

export interface UpdateArticleRecord {
  title?: string;
  summary?: string;
  url?: string;
  categoryId?: number;
  authorName?: string;
  status?: ArticleStatus;
}

export interface IArticleRepository {
  listCatalog(
    categorySlug?: string,
    status?: ArticleStatus,
  ): Promise<ArticleCatalogEntity>;
  listByUser(userId: string): Promise<ArticleCatalogEntity>;
  findById(id: number): Promise<ArticleEntity | null>;
  categoryExists(categoryId: number): Promise<boolean>;
  create(input: CreateArticleRecord): Promise<ArticleEntity>;
  update(id: number, input: UpdateArticleRecord): Promise<ArticleEntity>;
  remove(id: number): Promise<void>;
}

const articleSelection = {
  id: articles.id,
  title: articles.title,
  summary: articles.summary,
  url: articles.url,
  category: articleCategories.name,
  categorySlug: articleCategories.slug,
  categoryId: articles.categoryId,
  authorName: articles.authorName,
  authorUsername: profiles.username,
  authorImage: user.image,
  status: articles.status,
  userId: articles.userId,
  createdAt: articles.createdAt,
  updatedAt: articles.updatedAt,
};

export class ArticleRepository implements IArticleRepository {
  async listCatalog(
    categorySlug?: string,
    status?: ArticleStatus,
  ): Promise<ArticleCatalogEntity> {
    const conditions = [];
    if (categorySlug) {
      conditions.push(eq(articleCategories.slug, categorySlug));
    }
    if (status) {
      conditions.push(eq(articles.status, status));
    }
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [categories, articleRows] = await Promise.all([
      db
        .select({
          id: articleCategories.id,
          slug: articleCategories.slug,
          name: articleCategories.name,
        })
        .from(articleCategories)
        .where(eq(articleCategories.isActive, true))
        .orderBy(asc(articleCategories.sortOrder), asc(articleCategories.id)),
      db
        .select(articleSelection)
        .from(articles)
        .innerJoin(
          articleCategories,
          eq(articles.categoryId, articleCategories.id),
        )
        .leftJoin(user, eq(articles.userId, user.id))
        .leftJoin(profiles, eq(articles.userId, profiles.userId))
        .where(whereClause)
        .orderBy(desc(articles.createdAt), desc(articles.id)),
    ]);

    return {
      categories,
      articles: articleRows.map((row) => ({
        ...row,
        authorImage: resolveAvatarUrl(row.authorImage),
      })),
    };
  }

  async listByUser(userId: string): Promise<ArticleCatalogEntity> {
    const [categories, articleRows] = await Promise.all([
      db
        .select({
          id: articleCategories.id,
          slug: articleCategories.slug,
          name: articleCategories.name,
        })
        .from(articleCategories)
        .where(eq(articleCategories.isActive, true))
        .orderBy(asc(articleCategories.sortOrder), asc(articleCategories.id)),
      db
        .select(articleSelection)
        .from(articles)
        .innerJoin(
          articleCategories,
          eq(articles.categoryId, articleCategories.id),
        )
        .leftJoin(user, eq(articles.userId, user.id))
        .leftJoin(profiles, eq(articles.userId, profiles.userId))
        .where(eq(articles.userId, userId))
        .orderBy(desc(articles.createdAt), desc(articles.id)),
    ]);

    return {
      categories,
      articles: articleRows.map((row) => ({
        ...row,
        authorImage: resolveAvatarUrl(row.authorImage),
      })),
    };
  }

  async findById(id: number): Promise<ArticleEntity | null> {
    const [row] = await db
      .select(articleSelection)
      .from(articles)
      .innerJoin(
        articleCategories,
        eq(articles.categoryId, articleCategories.id),
      )
      .leftJoin(user, eq(articles.userId, user.id))
      .leftJoin(profiles, eq(articles.userId, profiles.userId))
      .where(eq(articles.id, id))
      .limit(1);

    return row
      ? { ...row, authorImage: resolveAvatarUrl(row.authorImage) }
      : null;
  }

  async categoryExists(categoryId: number): Promise<boolean> {
    const [row] = await db
      .select({ id: articleCategories.id })
      .from(articleCategories)
      .where(
        and(
          eq(articleCategories.id, categoryId),
          eq(articleCategories.isActive, true),
        ),
      )
      .limit(1);

    return Boolean(row);
  }

  async create(input: CreateArticleRecord): Promise<ArticleEntity> {
    const [result] = await db.insert(articles).values(input);
    const created = await this.findById(result.insertId);
    if (!created) {
      throw new Error('Failed to load created article');
    }
    return created;
  }

  async update(id: number, input: UpdateArticleRecord): Promise<ArticleEntity> {
    await db.update(articles).set(input).where(eq(articles.id, id));
    const updated = await this.findById(id);
    if (!updated) {
      throw new Error('Failed to load updated article');
    }
    return updated;
  }

  async remove(id: number): Promise<void> {
    await db.delete(articles).where(eq(articles.id, id));
  }
}
