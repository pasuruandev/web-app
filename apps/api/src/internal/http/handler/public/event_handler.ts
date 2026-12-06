import { Elysia } from 'elysia';
import { EventSlugParamsSchema } from '@/internal/entity/public_event_entity';
import { jsonResponse } from '@/internal/presenter/json';
import {
  type IPublicEventRepository,
  PublicEventRepository,
} from '@/internal/repository/mysql/public_event_repository';
import {
  type IPublicEventUseCase,
  PublicEventUseCase,
} from '@/internal/usecase/event/public_event_usecase';

const repository: IPublicEventRepository = new PublicEventRepository();
const publicEventUseCase: IPublicEventUseCase = new PublicEventUseCase(
  repository,
);

/**
 * Public community events endpoints (`GET /events` and `GET /events/:slug`).
 * No `auth`: anyone can call them.
 */
export const eventHandler = new Elysia({ prefix: '/events' })
  .get(
    '/',
    async ({ set }) => {
      const events = await publicEventUseCase.listAll();
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Events retrieved successfully',
        data: events,
      });
    },
    {
      detail: {
        tags: ['Events'],
        summary: 'List all community events (no sign-in needed)',
      },
    },
  )
  .get(
    '/:slug',
    async ({ params, set }) => {
      const event = await publicEventUseCase.getBySlug(params.slug);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Event retrieved successfully',
        data: event,
      });
    },
    {
      params: EventSlugParamsSchema,
      detail: {
        tags: ['Events'],
        summary: 'Get a single community event by slug (no sign-in needed)',
      },
    },
  );
