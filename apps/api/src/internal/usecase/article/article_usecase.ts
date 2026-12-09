import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '@/common/errors/app-error';
import type { ArticleStatus } from '@/db/article-schema';
import type {
  ArticleCatalogEntity,
  ArticleEntity,
  CreateArticleInput,
  UpdateArticleInput,
} from '@/internal/entity/article_entity';
import type {
  IArticleRepository,
  UpdateArticleRecord,
} from '@/internal/repository/mysql/article_repository';

export interface IArticleUseCase {
  listCatalog(
    categorySlug?: string,
    status?: ArticleStatus,
  ): Promise<ArticleCatalogEntity>;
  listByUser(userId: string): Promise<ArticleCatalogEntity>;
  getById(id: number): Promise<ArticleEntity>;
  create(
    userId: string,
    fallbackAuthorName: string,
    input: CreateArticleInput,
  ): Promise<ArticleEntity>;
  update(
    id: number,
    userId: string,
    input: UpdateArticleInput,
  ): Promise<ArticleEntity>;
  remove(id: number, userId: string): Promise<void>;
}

function assertHttpUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new BadRequestError('Article URL is not valid');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new BadRequestError('Article URL must use http or https');
  }

  return trimmed;
}

export class ArticleUseCase implements IArticleUseCase {
  constructor(private readonly repository: IArticleRepository) {}

  async listCatalog(
    categorySlug?: string,
    status?: ArticleStatus,
  ): Promise<ArticleCatalogEntity> {
    return this.repository.listCatalog(
      categorySlug?.trim() || undefined,
      status,
    );
  }

  async listByUser(userId: string): Promise<ArticleCatalogEntity> {
    return this.repository.listByUser(userId);
  }

  async getById(id: number): Promise<ArticleEntity> {
    const article = await this.repository.findById(id);
    if (!article) {
      throw new NotFoundError('Article not found');
    }
    return article;
  }

  async create(
    userId: string,
    fallbackAuthorName: string,
    input: CreateArticleInput,
  ): Promise<ArticleEntity> {
    const hasCategory = await this.repository.categoryExists(input.categoryId);
    if (!hasCategory) {
      throw new BadRequestError('Article category not found or inactive');
    }

    const authorName = (input.authorName ?? fallbackAuthorName).trim();
    if (!authorName) {
      throw new BadRequestError('Author name is required');
    }

    return this.repository.create({
      title: input.title.trim(),
      summary: input.summary.trim(),
      url: assertHttpUrl(input.url),
      categoryId: input.categoryId,
      authorName,
      status: input.status ?? 'waiting_acceptance',
      userId,
    });
  }

  async update(
    id: number,
    userId: string,
    input: UpdateArticleInput,
  ): Promise<ArticleEntity> {
    const existing = await this.getById(id);
    if (existing.userId !== userId) {
      throw new ForbiddenError('You can only update your own articles');
    }

    const updates: UpdateArticleRecord = {};

    if (input.title !== undefined) {
      updates.title = input.title.trim();
    }
    if (input.summary !== undefined) {
      updates.summary = input.summary.trim();
    }
    if (input.url !== undefined) {
      updates.url = assertHttpUrl(input.url);
    }
    if (input.categoryId !== undefined) {
      const hasCategory = await this.repository.categoryExists(
        input.categoryId,
      );
      if (!hasCategory) {
        throw new BadRequestError('Article category not found or inactive');
      }
      updates.categoryId = input.categoryId;
    }
    if (input.authorName !== undefined) {
      const authorName = input.authorName.trim();
      if (!authorName) {
        throw new BadRequestError('Author name cannot be empty');
      }
      updates.authorName = authorName;
    }
    if (input.status !== undefined) {
      updates.status = input.status;
    }

    if (Object.keys(updates).length === 0) {
      return existing;
    }

    return this.repository.update(id, updates);
  }

  async remove(id: number, userId: string): Promise<void> {
    const existing = await this.getById(id);
    if (existing.userId !== userId) {
      throw new ForbiddenError('You can only delete your own articles');
    }

    await this.repository.remove(id);
  }
}
