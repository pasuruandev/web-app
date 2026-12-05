import {
  AppError,
  InternalServerError,
  NotFoundError,
} from '@/common/errors/app-error';
import type { PublicProfileEntity } from '@/internal/entity/public_profile_entity';
import type { IPublicProfileRepository } from '@/internal/repository/mysql/public_profile_repository';

export interface IPublicProfileUseCase {
  getByUsername(username: string): Promise<PublicProfileEntity>;
  getMentors(): Promise<PublicProfileEntity[]>;
}

/** Reading a member's profile by username, for anyone (no session needed). */
export class PublicProfileUseCase implements IPublicProfileUseCase {
  constructor(private readonly repository: IPublicProfileRepository) {}

  async getByUsername(username: string): Promise<PublicProfileEntity> {
    try {
      // Usernames are stored in lowercase, so "Budi" finds "budi".
      const normalized = username.trim().toLowerCase();
      const stored = await this.repository.findByUsername(normalized);
      if (!stored) throw new NotFoundError('Member not found');

      const { createdAt, ...fields } = stored;
      return {
        username: normalized,
        ...fields,
        joinedAt: createdAt.toISOString().slice(0, 10),
      };
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new InternalServerError();
    }
  }

  async getMentors(): Promise<PublicProfileEntity[]> {
    try {
      const rows = await this.repository.findMentors();
      return rows.map(({ createdAt, ...fields }) => ({
        ...fields,
        joinedAt: createdAt.toISOString().slice(0, 10),
      }));
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new InternalServerError();
    }
  }
}
