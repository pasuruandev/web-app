import {
  AppError,
  BadRequestError,
  InternalServerError,
  NotFoundError,
} from '@/common/errors/app-error';
import { createScopedLogger } from '@/config/logger';
import type {
  ProfileEntity,
  UpdateProfileEntity,
  UsernameAvailabilityEntity,
} from '@/internal/entity/onboarding_entity';
import type { IOnboardingRepository } from '@/internal/repository/mysql/onboarding_repository';
import {
  type ProfileLookup,
  prepareProfileInput,
} from '@/internal/usecase/onboarding/profile_input';
import {
  deleteFromS3,
  isS3Configured,
  resolveAvatarUrl,
  uploadToS3,
} from '@/lib/s3';

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export interface IProfileUseCase {
  getProfile(userId: string): Promise<ProfileEntity>;
  /**
   * Whether `username` is free for this member: no other member has it. Works
   * before onboarding too, since it only needs the signed-in user's id.
   */
  isUsernameAvailable(
    userId: string,
    username: string,
  ): Promise<UsernameAvailabilityEntity>;
  updateProfile(
    userId: string,
    dto: UpdateProfileEntity,
  ): Promise<ProfileEntity>;
  updateAvatar(userId: string, file: File): Promise<{ image: string }>;
}

/**
 * Reading and editing the signed-in member's profile after onboarding.
 * Creating it stays with `OnboardingUseCase`, which also marks the account
 * as onboarded.
 */
export class ProfileUseCase implements IProfileUseCase {
  constructor(private readonly repository: IOnboardingRepository) {}
  private readonly logger = createScopedLogger('ProfileUseCase');

  async getProfile(userId: string): Promise<ProfileEntity> {
    try {
      const profile = await this.repository.findProfile(userId);
      if (!profile) throw new NotFoundError('Profile not found');
      return profile;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new InternalServerError();
    }
  }

  async isUsernameAvailable(
    userId: string,
    username: string,
  ): Promise<UsernameAvailabilityEntity> {
    try {
      // Same normalization as `prepareProfileInput`, so "Budi" is checked as "budi".
      const taken = await this.repository.isUsernameTaken(
        username.trim().toLowerCase(),
        userId,
      );
      return { available: !taken };
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new InternalServerError();
    }
  }

  async updateProfile(
    userId: string,
    dto: UpdateProfileEntity,
  ): Promise<ProfileEntity> {
    try {
      const current = await this.repository.findProfile(userId);
      if (!current) throw new NotFoundError('Profile not found');

      // An occupation the admin deactivated later must not lock its holders
      // out of editing the rest of their profile: keeping the one they have
      // is fine, picking a deactivated one anew is not.
      const lookup: ProfileLookup = {
        findActiveOccupationById: async (id) =>
          id === current.occupationId
            ? { id, name: current.occupationName }
            : this.repository.findActiveOccupationById(id),
        isUsernameTaken: (username, exceptUserId) =>
          this.repository.isUsernameTaken(username, exceptUserId),
      };
      const { name, profile } = await prepareProfileInput(lookup, userId, dto);

      await this.repository.updateProfile(userId, name, profile);

      this.logger.info({ userId }, 'Profile updated');
      const updated = await this.repository.findProfile(userId);
      if (!updated) throw new NotFoundError('Profile not found');
      return updated;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new InternalServerError();
    }
  }

  async updateAvatar(userId: string, file: File): Promise<{ image: string }> {
    try {
      if (!isS3Configured()) {
        throw new InternalServerError('Object storage is not configured');
      }

      const ext = AVATAR_EXT_BY_TYPE[file.type];
      if (!ext) {
        throw new BadRequestError(
          'Unsupported image format. Use JPEG, PNG, or WebP.',
        );
      }

      if (file.size <= 0 || file.size > AVATAR_MAX_BYTES) {
        throw new BadRequestError('Image size must be between 1B and 5MB.');
      }

      const previousImage = await this.repository.findUserImage(userId);
      const key = `avatars/${userId}/${crypto.randomUUID()}.${ext}`;
      const buffer = await file.arrayBuffer();

      await uploadToS3(key, buffer, file.type);
      await this.repository.updateUserImage(userId, key);

      // Best-effort cleanup of the previous avatar in S3.
      deleteFromS3(previousImage, 'avatars').catch((err) => {
        this.logger.warn(
          { userId, err },
          'Failed to delete previous avatar from S3',
        );
      });

      this.logger.info({ userId, key }, 'Avatar updated');
      return { image: resolveAvatarUrl(key) ?? key };
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      this.logger.error({ userId, error }, 'Failed to update avatar');
      throw new InternalServerError();
    }
  }
}
