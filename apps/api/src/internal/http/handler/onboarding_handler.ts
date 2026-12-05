import { Elysia } from 'elysia';
import { betterAuthPlugin } from '@/common/middleware/better-auth';
import { CompleteOnboardingSchema } from '@/internal/entity/onboarding_entity';
import { jsonResponse } from '@/internal/presenter/json';
import {
  type IOnboardingRepository,
  OnboardingRepository,
} from '@/internal/repository/mysql/onboarding_repository';
import {
  type IOnboardingUseCase,
  OnboardingUseCase,
} from '@/internal/usecase/onboarding/onboarding_usecase';

const onboardingRepository: IOnboardingRepository = new OnboardingRepository();
const onboardingUseCase: IOnboardingUseCase = new OnboardingUseCase(
  onboardingRepository,
);

/**
 * Endpoints behind the web onboarding (`apps/web/app/onboarding`). Both need
 * a signed-in Better Auth user (the session cookie), see the `auth` macro in
 * `common/middleware/better-auth.ts`.
 */
export const onboardingHandler = new Elysia({ prefix: '/onboarding' })
  .use(betterAuthPlugin)
  .get(
    '/occupations',
    async ({ set }) => {
      const occupations = await onboardingUseCase.getOccupations();
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Occupations retrieved successfully',
        data: occupations,
      });
    },
    {
      auth: true,
      detail: {
        tags: ['Onboarding'],
        summary: 'List the active occupations for the "Pekerjaan" dropdown',
      },
    },
  )
  .get(
    '/regions',
    ({ set }) =>
      jsonResponse({
        set,
        statusCode: 200,
        message: 'Regions retrieved successfully',
        data: onboardingUseCase.getRegions(),
      }),
    {
      auth: true,
      detail: {
        tags: ['Onboarding'],
        summary:
          'List the provinces with their kota/kabupaten for the "Domisili" dropdowns',
      },
    },
  )
  .post(
    '/',
    async ({ user, body, set }) => {
      const result = await onboardingUseCase.completeOnboarding(user.id, body);
      return jsonResponse({
        set,
        statusCode: 200,
        message: 'Onboarding completed successfully',
        data: result,
      });
    },
    {
      auth: true,
      body: CompleteOnboardingSchema,
      detail: {
        tags: ['Onboarding'],
        summary:
          "Save the signed-in member's profile and mark onboarding as done (repeatable)",
      },
    },
  );
