import { and, asc, eq, ne } from 'drizzle-orm';
import {
  AppError,
  BadRequestError,
  InternalServerError,
  NotFoundError,
} from '@/common/errors/app-error';
import { db } from '@/db';
import {
  type JobLevel,
  type NewProfile,
  occupations,
  profiles,
  user,
} from '@/db/schema';

export interface ActiveOccupation {
  id: number;
  name: string;
}

/** The profile fields, without the owner (`userId` comes from the session). */
export type ProfileInput = Omit<
  NewProfile,
  'userId' | 'createdAt' | 'updatedAt'
>;

/** A stored profile with the occupation's name, active or not. */
export interface StoredProfile {
  username: string | null;
  occupationId: number;
  occupationName: string;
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

/**
 * Occupations, and the member's profile: saved at onboarding, read and
 * edited afterwards.
 */
export interface IOnboardingRepository {
  /** Active occupations, in the order set by `sort_order`. */
  findActiveOccupations(): Promise<ActiveOccupation[]>;
  findActiveOccupationById(id: number): Promise<ActiveOccupation | null>;
  /**
   * Whether another member already uses `username` (lowercase). The member's
   * own profile, `exceptUserId`, does not count, so saving again with the
   * same username is fine.
   */
  isUsernameTaken(username: string, exceptUserId: string): Promise<boolean>;
  /**
   * Saves the member's profile and marks the account as onboarded, in one
   * transaction: either both happen or neither does. Safe to repeat, the
   * profile row is replaced. Throws BadRequestError when the username
   * belongs to someone else.
   */
  completeOnboarding(
    userId: string,
    name: string,
    profile: ProfileInput,
  ): Promise<void>;
  findProfile(userId: string): Promise<StoredProfile | null>;
  /**
   * Replaces an existing profile and the account name in one transaction.
   * Throws NotFoundError when the member has no profile yet: only
   * `completeOnboarding` may create one, since it also marks the account.
   * Throws BadRequestError when the username belongs to someone else.
   */
  updateProfile(
    userId: string,
    name: string,
    profile: ProfileInput,
  ): Promise<void>;
  findUserImage(userId: string): Promise<string | null>;
  updateUserImage(userId: string, image: string | null): Promise<void>;
}

/**
 * Turns the database refusing a write into the 400 the member can act on:
 * a username or occupation that was fine at the check but not at the write
 * (someone else took it, or it was removed, in between). Does nothing for
 * any other error, so the caller can treat that as a server error.
 *
 * Drizzle wraps the driver's error in `DrizzleQueryError`; the MySQL code
 * and message are on its `cause`.
 */
function throwIfRejectedByDatabase(error: any): void {
  const driver = error?.cause ?? error;
  const code = driver?.code;
  const errno = driver?.errno;
  const message = String(driver?.sqlMessage ?? driver?.message ?? '');

  if (
    (code === 'ER_DUP_ENTRY' || errno === 1062) &&
    message.includes('profiles_username_unique')
  ) {
    throw new BadRequestError('Username is already taken', [
      { path: '/username', message: 'Username is already taken' },
    ]);
  }
  if (code === 'ER_NO_REFERENCED_ROW_2' || errno === 1452) {
    throw new BadRequestError('Selected occupation is not available', [
      { path: '/occupationId', message: 'Occupation is not available' },
    ]);
  }
}

export class OnboardingRepository implements IOnboardingRepository {
  constructor(
    private readonly interfaceName: string = 'IOnboardingRepository',
  ) {}

  async findActiveOccupations(): Promise<ActiveOccupation[]> {
    const funcName = 'findActiveOccupations';
    try {
      return await db
        .select({ id: occupations.id, name: occupations.name })
        .from(occupations)
        .where(eq(occupations.isActive, true))
        .orderBy(asc(occupations.sortOrder), asc(occupations.id));
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async findActiveOccupationById(id: number): Promise<ActiveOccupation | null> {
    const funcName = 'findActiveOccupationById';
    try {
      const [row] = await db
        .select({ id: occupations.id, name: occupations.name })
        .from(occupations)
        .where(and(eq(occupations.id, id), eq(occupations.isActive, true)))
        .limit(1);
      return row ?? null;
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async isUsernameTaken(
    username: string,
    exceptUserId: string,
  ): Promise<boolean> {
    const funcName = 'isUsernameTaken';
    try {
      const [row] = await db
        .select({ userId: profiles.userId })
        .from(profiles)
        .where(
          and(
            eq(profiles.username, username),
            ne(profiles.userId, exceptUserId),
          ),
        )
        .limit(1);
      return !!row;
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async completeOnboarding(
    userId: string,
    name: string,
    profile: ProfileInput,
  ): Promise<void> {
    const funcName = 'completeOnboarding';
    try {
      await db.transaction(async (tx) => {
        // Not `INSERT ... ON DUPLICATE KEY UPDATE`: `username` is unique too,
        // so a username owned by another member would make MySQL update
        // *that* member's row instead of failing.
        const [existing] = await tx
          .select({ userId: profiles.userId })
          .from(profiles)
          .where(eq(profiles.userId, userId))
          .limit(1);
        if (existing) {
          await tx
            .update(profiles)
            .set(profile)
            .where(eq(profiles.userId, userId));
        } else {
          await tx.insert(profiles).values({ userId, ...profile });
        }
        await tx
          .update(user)
          .set({ name, isOnboard: true })
          .where(eq(user.id, userId));
      });
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throwIfRejectedByDatabase(error);
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async findProfile(userId: string): Promise<StoredProfile | null> {
    const funcName = 'findProfile';
    try {
      const [row] = await db
        .select({
          username: profiles.username,
          occupationId: profiles.occupationId,
          occupationName: occupations.name,
          jobLevel: profiles.jobLevel,
          institution: profiles.institution,
          workExperienceYears: profiles.workExperienceYears,
          province: profiles.province,
          regency: profiles.regency,
          bio: profiles.bio,
          skills: profiles.skills,
          instagram: profiles.instagram,
          github: profiles.github,
          linkedin: profiles.linkedin,
          joinedYear: profiles.joinedYear,
        })
        .from(profiles)
        .innerJoin(occupations, eq(occupations.id, profiles.occupationId))
        .where(eq(profiles.userId, userId))
        .limit(1);
      return row ?? null;
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async updateProfile(
    userId: string,
    name: string,
    profile: ProfileInput,
  ): Promise<void> {
    const funcName = 'updateProfile';
    try {
      await db.transaction(async (tx) => {
        const [existing] = await tx
          .select({ userId: profiles.userId })
          .from(profiles)
          .where(eq(profiles.userId, userId))
          .limit(1);
        if (!existing) throw new NotFoundError('Profile not found');

        await tx
          .update(profiles)
          .set(profile)
          .where(eq(profiles.userId, userId));
        await tx.update(user).set({ name }).where(eq(user.id, userId));
      });
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throwIfRejectedByDatabase(error);
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async findUserImage(userId: string): Promise<string | null> {
    const funcName = 'findUserImage';
    try {
      const [row] = await db
        .select({ image: user.image })
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);
      return row?.image ?? null;
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async updateUserImage(userId: string, image: string | null): Promise<void> {
    const funcName = 'updateUserImage';
    try {
      await db.update(user).set({ image }).where(eq(user.id, userId));
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }
}
