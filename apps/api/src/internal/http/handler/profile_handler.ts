import { Elysia, t } from 'elysia';
import { betterAuthPlugin } from '@/common/middleware/better-auth';
import {
  UpdateProfileSchema,
  UsernameAvailabilityQuerySchema,
} from '@/internal/entity/onboarding_entity';
import { jsonResponse } from '@/internal/presenter/json';
import {
  type IOnboardingRepository,
  OnboardingRepository,
} from '@/internal/repository/mysql/onboarding_repository';
import {
  type IProfileUseCase,
  ProfileUseCase,
} from '@/internal/usecase/profile/profile_usecase';

const repository: IOnboardingRepository = new OnboardingRepository();
const profileUseCase: IProfileUseCase = new ProfileUseCase(repository);

/**
 * The signed-in member's own profile. Always the session's user: there is no
 * id in the path or the body, so nobody can read or change someone else's.
 */
export const profileHandler = new Elysia({ prefix: '/profile' })
  .use(betterAuthPlugin)
  .get(
    '/',
    async ({ user, set }) => {
      const profile = await profileUseCase.getProfile(user.id);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Profile retrieved successfully',
        data: profile,
      });
    },
    {
      auth: true,
      detail: {
        tags: ['Profile'],
        summary: "Get the signed-in member's profile (404 before onboarding)",
      },
    },
  )
  .get(
    '/username-available',
    async ({ user, query, set }) => {
      const result = await profileUseCase.isUsernameAvailable(
        user.id,
        query.username,
      );
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Username availability checked successfully',
        data: result,
      });
    },
    {
      auth: true,
      query: UsernameAvailabilityQuerySchema,
      detail: {
        tags: ['Profile'],
        summary:
          "Check whether a username is free (the signed-in member's own username counts as free)",
      },
    },
  )
  .put(
    '/',
    async ({ user, body, set }) => {
      const profile = await profileUseCase.updateProfile(user.id, body);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Profile updated successfully',
        data: profile,
      });
    },
    {
      auth: true,
      body: UpdateProfileSchema,
      detail: {
        tags: ['Profile'],
        summary:
          "Replace the signed-in member's profile (same fields and rules as onboarding)",
      },
    },
  )
  .post(
    '/avatar',
    async ({ user, body, set }) => {
      const result = await profileUseCase.updateAvatar(user.id, body.file);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Profile photo updated successfully',
        data: result,
      });
    },
    {
      auth: true,
      body: t.Object({
        file: t.File(),
      }),
      detail: {
        tags: ['Profile'],
        summary: "Upload and update the signed-in member's profile photo",
      },
    },
  );
