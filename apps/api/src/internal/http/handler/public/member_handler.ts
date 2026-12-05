import { Elysia } from 'elysia';
import { PublicProfileParamsSchema } from '@/internal/entity/public_profile_entity';
import { jsonResponse } from '@/internal/presenter/json';
import {
  type IPublicProfileRepository,
  PublicProfileRepository,
} from '@/internal/repository/mysql/public_profile_repository';
import {
  type IPublicProfileUseCase,
  PublicProfileUseCase,
} from '@/internal/usecase/profile/public_profile_usecase';

const repository: IPublicProfileRepository = new PublicProfileRepository();
const publicProfileUseCase: IPublicProfileUseCase = new PublicProfileUseCase(
  repository,
);

/**
 * A member's public profile, behind the web page `/profile/:username`.
 * No `auth`: anyone can call it, so the answer only holds what
 * `PublicProfileEntity` allows.
 */
export const memberHandler = new Elysia({ prefix: '/members' })
  .get(
    '/mentors',
    async ({ set }) => {
      const mentors = await publicProfileUseCase.getMentors();
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Mentors retrieved successfully',
        data: mentors,
      });
    },
    {
      detail: {
        tags: ['Members'],
        summary: 'List of community mentors (no sign-in needed)',
      },
    },
  )
  .get(
    '/:username',
    async ({ params, set }) => {
      const profile = await publicProfileUseCase.getByUsername(params.username);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Member profile retrieved successfully',
        data: profile,
      });
    },
    {
      params: PublicProfileParamsSchema,
      detail: {
        tags: ['Members'],
        summary:
          "A member's public profile by username (no sign-in needed, never includes the email)",
      },
    },
  );
