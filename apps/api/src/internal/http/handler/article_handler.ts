import { Elysia } from 'elysia';
import { betterAuthPlugin } from '@/common/middleware/better-auth';
import {
  ArticleIdParamsSchema,
  ArticleListQuerySchema,
  CreateArticleSchema,
  UpdateArticleSchema,
} from '@/internal/entity/article_entity';
import { jsonResponse } from '@/internal/presenter/json';
import {
  ArticleRepository,
  type IArticleRepository,
} from '@/internal/repository/mysql/article_repository';
import {
  ArticleUseCase,
  type IArticleUseCase,
} from '@/internal/usecase/article/article_usecase';

const repository: IArticleRepository = new ArticleRepository();
const articleUseCase: IArticleUseCase = new ArticleUseCase(repository);

/**
 * Community articles CRUD endpoints (`/articles`).
 * Reading is public; creating, updating, and deleting require a signed-in
 * member (Better Auth session cookie) and check ownership on write.
 */
export const articleHandler = new Elysia({ prefix: '/articles' })
  .use(betterAuthPlugin)
  .get(
    '/',
    async ({ query, set }) => {
      const catalog = await articleUseCase.listCatalog(
        query.category,
        query.status,
      );
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Articles retrieved successfully',
        data: catalog,
      });
    },
    {
      query: ArticleListQuerySchema,
      detail: {
        tags: ['Articles'],
        summary: 'List all community articles and active categories',
      },
    },
  )
  .get(
    '/me',
    async ({ user, set }) => {
      const catalog = await articleUseCase.listByUser(user.id);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Member articles retrieved successfully',
        data: catalog,
      });
    },
    {
      auth: true,
      detail: {
        tags: ['Articles'],
        summary: 'List articles submitted by the signed-in member',
      },
    },
  )
  .get(
    '/:id',
    async ({ params, set }) => {
      const article = await articleUseCase.getById(Number(params.id));
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Article retrieved successfully',
        data: article,
      });
    },
    {
      params: ArticleIdParamsSchema,
      detail: {
        tags: ['Articles'],
        summary: 'Get a single article by ID',
      },
    },
  )
  .post(
    '/',
    async ({ user, body, set }) => {
      const article = await articleUseCase.create(user.id, user.name, body);
      return jsonResponse({
        set,
        statusCode: 201,
        message: 'Article created successfully',
        data: article,
      });
    },
    {
      auth: true,
      body: CreateArticleSchema,
      detail: {
        tags: ['Articles'],
        summary: 'Create a new community article (signed-in member)',
      },
    },
  )
  .put(
    '/:id',
    async ({ user, params, body, set }) => {
      const article = await articleUseCase.update(
        Number(params.id),
        user.id,
        body,
      );
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Article updated successfully',
        data: article,
      });
    },
    {
      auth: true,
      params: ArticleIdParamsSchema,
      body: UpdateArticleSchema,
      detail: {
        tags: ['Articles'],
        summary: 'Update an article owned by the signed-in member',
      },
    },
  )
  .delete(
    '/:id',
    async ({ user, params, set }) => {
      await articleUseCase.remove(Number(params.id), user.id);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Article deleted successfully',
      });
    },
    {
      auth: true,
      params: ArticleIdParamsSchema,
      detail: {
        tags: ['Articles'],
        summary: 'Delete an article owned by the signed-in member',
      },
    },
  );
