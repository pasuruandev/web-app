import type { PublicToolsCatalogEntity } from '@/internal/entity/public_tool_entity';
import type { IPublicToolRepository } from '@/internal/repository/mysql/public_tool_repository';

export interface IPublicToolUseCase {
  getCatalog(): Promise<PublicToolsCatalogEntity>;
}

const CACHE_TTL_MS = 60_000;

export class PublicToolUseCase implements IPublicToolUseCase {
  private cached: {
    data: PublicToolsCatalogEntity;
    expiresAt: number;
  } | null = null;

  constructor(private readonly repository: IPublicToolRepository) {}

  async getCatalog(): Promise<PublicToolsCatalogEntity> {
    const now = Date.now();
    if (this.cached && this.cached.expiresAt > now) {
      return this.cached.data;
    }

    const data = await this.repository.getCatalog();
    this.cached = {
      data,
      expiresAt: now + CACHE_TTL_MS,
    };
    return data;
  }
}
