import { type Static, t } from 'elysia';
import { JOB_LEVELS, type JobLevel } from '@/db/profile-schema';

// Usernames only, as on the web form: letters, digits, ".", "_" and "-".
// A pasted URL or an "@name" fails this on purpose.
const HANDLE_PATTERN = '^[A-Za-z0-9._-]*$';

const handle = (label: string) =>
  t.Optional(
    t.String({
      maxLength: 60,
      pattern: HANDLE_PATTERN,
      description: `${label} username only, without "@" or a URL`,
      examples: ['pasuruandev'],
      error: `${label} must be a username only (letters, numbers, ".", "_" and "-", max 60)`,
    }),
  );

/**
 * A member's public username: shared by the profile body and by the
 * availability check, so both accept exactly the same format. Whether it is
 * taken is not a format rule, see `prepareProfileInput`.
 */
export const UsernameSchema = t.String({
  minLength: 3,
  maxLength: 30,
  pattern: '^[A-Za-z0-9_]+$',
  description:
    'Public username without "@", unique across members. Letters, numbers and "_" only; stored in lowercase',
  examples: ['siti_aminah'],
  error: 'Username must be 3-30 characters: letters, numbers and "_" only',
});

/** Query of `GET /profile/username-available`. */
export const UsernameAvailabilityQuerySchema = t.Object({
  username: UsernameSchema,
});

/** Answer of `GET /profile/username-available`. */
export interface UsernameAvailabilityEntity {
  /** `true` when no other member has it. The member's own counts as available. */
  available: boolean;
}

/**
 * What the web onboarding sends when the member finishes both steps.
 * Limits mirror `MAX_LENGTH` in `apps/web/lib/profile.ts`
 * and the column sizes in `src/db/profile-schema.ts`.
 *
 * Optional text fields may be sent as "" (stored as NULL). The member's
 * identity is never taken from the body: the profile always belongs to the
 * signed-in user.
 */
export const CompleteOnboardingSchema = t.Object({
  name: t.String({
    minLength: 1,
    maxLength: 80,
    description: 'Display name, saved on the account',
    examples: ['Siti Aminah'],
    error: 'Name is required (max 80 characters)',
  }),
  username: UsernameSchema,
  occupationId: t.Integer({
    minimum: 1,
    description: 'ID of an active occupation from GET /onboarding/occupations',
    examples: [3],
    error: 'A valid occupation is required',
  }),
  // Not `t.UnionEnum`: that one adds the first value as `default`, which
  // would silently turn a missing level into "junior" instead of a 422.
  jobLevel: t.Union(
    JOB_LEVELS.map((level) => t.Literal(level)),
    {
      description:
        'Job level: "junior" (also fresh graduates), "medior" or "senior"',
      examples: ['junior'],
      error: 'Job level must be one of: junior, medior, senior',
    },
  ),
  institution: t.Optional(
    t.String({
      maxLength: 100,
      description: 'Company, campus or school name',
      error: 'Institution must be at most 100 characters',
    }),
  ),
  workExperienceYears: t.Optional(
    t.Nullable(
      t.Integer({
        minimum: 0,
        maximum: 60,
        description: 'Whole years of work experience',
        examples: [3],
        error: 'Work experience must be a whole number between 0 and 60',
      }),
    ),
  ),
  joinedYear: t.Optional(
    t.Nullable(
      t.Integer({
        minimum: 1900,
        maximum: 2100,
        description: 'Year the member joined the community',
        examples: [2024],
        error: 'Joined year must be a whole number between 1900 and 2100',
      }),
    ),
  ),
  province: t.String({
    minLength: 1,
    maxLength: 60,
    description:
      'Province of residence, exactly as listed by GET /onboarding/regions',
    examples: ['Jawa Timur'],
    error: 'Province is required (max 60 characters)',
  }),
  regency: t.String({
    minLength: 1,
    maxLength: 60,
    description:
      'City or regency (kota/kabupaten) of residence, exactly as listed under its province by GET /onboarding/regions',
    examples: ['Kota Pasuruan'],
    error: 'City/regency is required (max 60 characters)',
  }),
  bio: t.Optional(
    t.String({
      maxLength: 480,
      description: 'Short self-introduction',
      error: 'Bio must be at most 480 characters',
    }),
  ),
  skills: t.Optional(
    t.Array(
      t.String({
        minLength: 1,
        maxLength: 50,
        error: 'Each skill must be between 1 and 50 characters',
      }),
      {
        maxItems: 20,
        description: 'Technical or domain skills (max 20 items)',
        examples: [['Laravel', 'MySQL', 'TypeScript']],
        error: 'Skills can have at most 20 items (max 50 characters each)',
      },
    ),
  ),
  instagram: handle('Instagram'),
  github: handle('GitHub'),
  linkedin: handle('LinkedIn'),
});

export type CompleteOnboardingEntity = Static<typeof CompleteOnboardingSchema>;

/**
 * Editing the profile later takes exactly what onboarding takes: the same
 * fields with the same rules, so there is one definition of a valid profile.
 */
export const UpdateProfileSchema = CompleteOnboardingSchema;
export type UpdateProfileEntity = CompleteOnboardingEntity;

/** The signed-in member's profile, as `GET /profile` returns it. */
export interface ProfileEntity {
  /** Lowercase, without "@". `null` for profiles saved before the field existed. */
  username: string | null;
  occupationId: number;
  /** Name of the occupation, also when it has been deactivated since. */
  occupationName: string;
  /** `null` for profiles saved before the field existed. */
  jobLevel: JobLevel | null;
  institution: string | null;
  workExperienceYears: number | null;
  province: string;
  regency: string;
  bio: string | null;
  skills: string[] | null;
  instagram: string | null;
  github: string | null;
  linkedin: string | null;
  joinedYear: number | null;
}

/** One province with its kota/kabupaten, for the "Domisili" dropdowns. */
export interface RegionEntity {
  province: string;
  regencies: string[];
}

export interface OccupationEntity {
  id: number;
  name: string;
}

export interface OnboardingResultEntity {
  isOnboard: true;
}
