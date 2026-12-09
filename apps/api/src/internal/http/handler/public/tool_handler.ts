import { Elysia } from 'elysia';
import { jsonResponse } from '@/internal/presenter/json';
import {
  type IPublicToolRepository,
  PublicToolRepository,
} from '@/internal/repository/mysql/public_tool_repository';
import {
  type IPublicToolUseCase,
  PublicToolUseCase,
} from '@/internal/usecase/tool/public_tool_usecase';

const repository: IPublicToolRepository = new PublicToolRepository();
const publicToolUseCase: IPublicToolUseCase = new PublicToolUseCase(repository);

/**
 * Public open source tools endpoints (`GET /tools`).
 * No `auth`: anyone can call them.
 */
export const toolHandler = new Elysia({ prefix: '/tools' }).get(
  '/',
  async ({ set }) => {
    const catalog = await publicToolUseCase.getCatalog();
    set.headers['cache-control'] =
      'public, max-age=60, stale-while-revalidate=300';
    return jsonResponse({
      set,
      statusCode: 200,
      message: 'Tools retrieved successfully',
      data: catalog,
    });
  },
  {
    detail: {
      tags: ['Tools'],
      summary: 'List all recommended open source tools and categories',
    },
  },
);
