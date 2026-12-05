import { AppError, InternalServerError } from '@/common/errors/app-error';
import { createScopedLogger } from '@/config/logger';
import type {
  CompleteOnboardingEntity,
  OccupationEntity,
  OnboardingResultEntity,
  RegionEntity,
} from '@/internal/entity/onboarding_entity';
import type { IOnboardingRepository } from '@/internal/repository/mysql/onboarding_repository';
import { prepareProfileInput } from './profile_input';
import { getRegions } from './regions';

export interface IOnboardingUseCase {
  getOccupations(): Promise<OccupationEntity[]>;
  getRegions(): RegionEntity[];
  completeOnboarding(
    userId: string,
    dto: CompleteOnboardingEntity,
  ): Promise<OnboardingResultEntity>;
}

export class OnboardingUseCase implements IOnboardingUseCase {
  constructor(private readonly onboardingRepository: IOnboardingRepository) {}
  private readonly logger = createScopedLogger('OnboardingUseCase');

  async getOccupations(): Promise<OccupationEntity[]> {
    try {
      return await this.onboardingRepository.findActiveOccupations();
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new InternalServerError();
    }
  }

  getRegions(): RegionEntity[] {
    return getRegions();
  }

  async completeOnboarding(
    userId: string,
    dto: CompleteOnboardingEntity,
  ): Promise<OnboardingResultEntity> {
    try {
      const { name, profile } = await prepareProfileInput(
        this.onboardingRepository,
        userId,
        dto,
      );
      await this.onboardingRepository.completeOnboarding(userId, name, profile);

      this.logger.info({ userId }, 'Onboarding completed');
      return { isOnboard: true };
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      throw new InternalServerError();
    }
  }
}
