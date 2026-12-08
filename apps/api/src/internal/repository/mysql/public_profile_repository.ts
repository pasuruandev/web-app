import { and, asc, eq, isNotNull } from 'drizzle-orm';
import { InternalServerError } from '@/common/errors/app-error';
import { db } from '@/db';
import { type JobLevel, occupations, profiles, user } from '@/db/schema';
import { resolveAvatarUrl } from '@/lib/s3';

/** A stored profile joined with its owner's account, as the public page needs it. */
export interface StoredPublicProfile {
  name: string;
  image: string | null;
  isMentor: boolean;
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
  createdAt: Date;
}

export interface StoredPublicMentor extends StoredPublicProfile {
  username: string;
}

export interface IPublicProfileRepository {
  /** `username` must already be lowercase. `null` when no member has it. */
  findByUsername(username: string): Promise<StoredPublicProfile | null>;
  /** All members marked as mentor who have a public username. */
  findMentors(): Promise<StoredPublicMentor[]>;
}

export class PublicProfileRepository implements IPublicProfileRepository {
  constructor(
    private readonly interfaceName: string = 'IPublicProfileRepository',
  ) {}

  async findByUsername(username: string): Promise<StoredPublicProfile | null> {
    const funcName = 'findByUsername';
    try {
      // Pick the columns one by one, never `select()` the whole row: the
      // `user` table also holds the email, which must not reach this page.
      const [row] = await db
        .select({
          name: user.name,
          image: user.image,
          isMentor: user.isMentor,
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
          createdAt: user.createdAt,
        })
        .from(profiles)
        .innerJoin(user, eq(user.id, profiles.userId))
        .innerJoin(occupations, eq(occupations.id, profiles.occupationId))
        .where(eq(profiles.username, username))
        .limit(1);
      return row ? { ...row, image: resolveAvatarUrl(row.image) } : null;
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }

  async findMentors(): Promise<StoredPublicMentor[]> {
    const funcName = 'findMentors';
    try {
      const rows = await db
        .select({
          username: profiles.username,
          name: user.name,
          image: user.image,
          isMentor: user.isMentor,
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
          createdAt: user.createdAt,
        })
        .from(profiles)
        .innerJoin(user, eq(user.id, profiles.userId))
        .innerJoin(occupations, eq(occupations.id, profiles.occupationId))
        .where(and(eq(user.isMentor, true), isNotNull(profiles.username)))
        .orderBy(asc(user.createdAt));

      return rows
        .filter((row): row is StoredPublicMentor => row.username !== null)
        .map((row) => ({ ...row, image: resolveAvatarUrl(row.image) }));
    } catch (error: any) {
      throw new InternalServerError(
        `[${this.interfaceName}.${funcName}] ${error.message || error}`,
      );
    }
  }
}
