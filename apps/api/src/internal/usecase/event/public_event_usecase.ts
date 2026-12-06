import { NotFoundError } from '@/common/errors/app-error';
import type { PublicEventEntity } from '@/internal/entity/public_event_entity';
import type { IPublicEventRepository } from '@/internal/repository/mysql/public_event_repository';

export interface IPublicEventUseCase {
  listAll(): Promise<PublicEventEntity[]>;
  getBySlug(slug: string): Promise<PublicEventEntity>;
}

export class PublicEventUseCase implements IPublicEventUseCase {
  constructor(private readonly repository: IPublicEventRepository) {}

  async listAll(): Promise<PublicEventEntity[]> {
    return this.repository.listAll();
  }

  async getBySlug(slug: string): Promise<PublicEventEntity> {
    const event = await this.repository.findBySlug(slug.trim().toLowerCase());
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return event;
  }
}
