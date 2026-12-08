import { BadRequestError } from '@/common/errors/app-error';
import type { CompleteOnboardingEntity } from '@/internal/entity/onboarding_entity';
import type {
  ActiveOccupation,
  ProfileInput,
} from '@/internal/repository/mysql/onboarding_repository';
import { isProvince, isRegencyOf } from './regions';

/** Same shape the validation error handler returns, so clients read both alike. */
type FieldIssue = { path: string; message: string };

/** What the checks need from storage. */
export interface ProfileLookup {
  findActiveOccupationById(id: number): Promise<ActiveOccupation | null>;
  isUsernameTaken(username: string, exceptUserId: string): Promise<boolean>;
}

/** "" and whitespace-only become NULL in the database. */
const emptyToNull = (value: string | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

/**
 * Normalizes a skill list: trims each item, drops empty entries, deduplicates
 * case-insensitively while preserving the first-seen casing, and returns
 * `null` when nothing remains.
 */
const normalizeSkills = (skills: string[] | undefined): string[] | null => {
  if (!skills || skills.length === 0) return null;
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of skills) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result.length > 0 ? result : null;
};

/**
 * Turns a request body into what gets stored, or throws a 400 listing every
 * field that is not acceptable. Shared by onboarding and by editing the
 * profile later, so both accept exactly the same profiles.
 *
 * The schema has already checked types, lengths and the username's
 * characters. What is left is what it cannot express: whitespace-only
 * values, a province and kota/kabupaten from the region list (`regions.ts`),
 * an occupation that must exist and still be active, and a username no other
 * member has. `userId` is the member saving, whose own username
 * does not count as taken.
 */
export async function prepareProfileInput(
  lookup: ProfileLookup,
  userId: string,
  dto: CompleteOnboardingEntity,
): Promise<{ name: string; profile: ProfileInput }> {
  const name = dto.name.trim();
  // Usernames are case-insensitive: "Budi" and "budi" are the same member.
  const username = dto.username.trim().toLowerCase();
  const province = dto.province.trim();
  const regency = dto.regency.trim();

  const issues: FieldIssue[] = [];
  if (!name) issues.push({ path: '/name', message: 'Name is required' });
  if (!province)
    issues.push({ path: '/province', message: 'Province is required' });
  else if (!isProvince(province))
    issues.push({ path: '/province', message: 'Province is not available' });
  if (!regency)
    issues.push({ path: '/regency', message: 'City/regency is required' });
  else if (isProvince(province) && !isRegencyOf(province, regency))
    issues.push({
      path: '/regency',
      message: 'City/regency is not in the chosen province',
    });

  if (await lookup.isUsernameTaken(username, userId)) {
    issues.push({ path: '/username', message: 'Username is already taken' });
  }

  const occupation = await lookup.findActiveOccupationById(dto.occupationId);
  if (!occupation) {
    issues.push({
      path: '/occupationId',
      message: 'Occupation is not available',
    });
  }

  if (issues.length > 0) {
    throw new BadRequestError('Validation failed', issues);
  }

  return {
    name,
    profile: {
      username,
      occupationId: dto.occupationId,
      jobLevel: dto.jobLevel,
      institution: emptyToNull(dto.institution),
      workExperienceYears: dto.workExperienceYears ?? null,
      joinedYear: dto.joinedYear ?? null,
      province,
      regency,
      bio: emptyToNull(dto.bio),
      skills: normalizeSkills(dto.skills),
      instagram: emptyToNull(dto.instagram),
      github: emptyToNull(dto.github),
      linkedin: emptyToNull(dto.linkedin),
    },
  };
}
