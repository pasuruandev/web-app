import { t } from 'elysia';
import type { JobLevel } from '@/db/profile-schema';
import { UsernameSchema } from '@/internal/entity/onboarding_entity';

/** Path of `GET /members/:username`: the same username format as everywhere else. */
export const PublicProfileParamsSchema = t.Object({
  username: UsernameSchema,
});

/**
 * What anyone can read about a member, signed in or not, as
 * `GET /members/:username` returns it.
 *
 * Deliberately left out: the email, the user id and the onboarding flag.
 * Add a field here only when it is fine to show to the whole internet.
 */
export interface PublicProfileEntity {
  /** Lowercase, without "@". The one that was asked for. */
  username: string;
  /** Display name from the account. */
  name: string;
  /** Profile photo URL (Google), or `null` when the account has none. */
  image: string | null;
  isMentor: boolean;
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
  /** Year the member joined the community, or `null` if not set. */
  joinedYear: number | null;
  /** ISO date ("2026-03-14") the account was created. */
  joinedAt: string;
}
