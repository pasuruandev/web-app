import { Elysia } from 'elysia';
import { betterAuthPlugin } from '@/common/middleware/better-auth';
import {
  EventRegistrationIdParamsSchema,
  RegisterEventBodySchema,
} from '@/internal/entity/event_registration_entity';
import { EventSlugParamsSchema } from '@/internal/entity/public_event_entity';
import { jsonResponse } from '@/internal/presenter/json';
import {
  EventRegistrationRepository,
  type IEventRegistrationRepository,
} from '@/internal/repository/mysql/event_registration_repository';
import {
  EventRegistrationUseCase,
  type IEventRegistrationUseCase,
} from '@/internal/usecase/event/event_registration_usecase';

const repository: IEventRegistrationRepository =
  new EventRegistrationRepository();
const registrationUseCase: IEventRegistrationUseCase =
  new EventRegistrationUseCase(repository);

/**
 * Member event registration endpoints (`/events/:slug/register`,
 * `/events/:slug/registration/me`, `/event-registrations/me`).
 * Requires a signed-in Better Auth member session.
 */
export const eventRegistrationHandler = new Elysia()
  .use(betterAuthPlugin)
  .get(
    '/event-registrations/me',
    async ({ user, set }) => {
      const registrations = await registrationUseCase.listMyRegistrations(
        user.id,
      );
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Member event registrations retrieved successfully',
        data: registrations,
      });
    },
    {
      auth: true,
      detail: {
        tags: ['Events'],
        summary: 'List event registrations for the signed-in member',
      },
    },
  )
  .get(
    '/events/:slug/registration/me',
    async ({ user, params, set }) => {
      const registration = await registrationUseCase.getMyRegistration(
        params.slug,
        user.id,
      );
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Event registration status retrieved successfully',
        data: registration,
      });
    },
    {
      auth: true,
      params: EventSlugParamsSchema,
      detail: {
        tags: ['Events'],
        summary: 'Get signed-in member registration for an event',
      },
    },
  )
  .post(
    '/events/:slug/register',
    async ({ user, params, body, set }) => {
      const registration = await registrationUseCase.register(
        params.slug,
        user,
        body,
      );
      return jsonResponse({
        set,
        statusCode: 201,
        message: 'Pendaftaran event berhasil',
        data: registration,
      });
    },
    {
      auth: true,
      params: EventSlugParamsSchema,
      body: RegisterEventBodySchema,
      detail: {
        tags: ['Events'],
        summary: 'Register the signed-in onboarded member for an event',
      },
    },
  )
  .post(
    '/event-registrations/:id/cancel',
    async ({ user, params, set }) => {
      const registration = await registrationUseCase.cancel(
        Number(params.id),
        user.id,
      );
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Pendaftaran event berhasil dibatalkan',
        data: registration,
      });
    },
    {
      auth: true,
      params: EventRegistrationIdParamsSchema,
      detail: {
        tags: ['Events'],
        summary: 'Cancel an event registration owned by the signed-in member',
      },
    },
  );
