import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { ApiRepository } from '@/modules/Api'
import { ListResponseType } from '@/types/IApiResponse'

export class DesignWorkUseCase {
  private repository = ApiRepository.designWorks

  executeGetAll(limit?: number, offset?: number, searchTerm?: string, filters?: Partial<DesignWorkEntity>): Promise<ListResponseType<DesignWorkEntity[]>> {
    return this.repository.getAll(limit, offset, searchTerm, filters)
  }

  executeGetById(id: string): Promise<DesignWorkEntity | null> {
    return this.repository.getById(id)
  }

  executeGetPublished(limit?: number): Promise<DesignWorkEntity[]> {
    return this.repository.getPublished(limit)
  }

  executeGetPublishedBySlug(slug: string): Promise<DesignWorkEntity | null> {
    return this.repository.getPublishedBySlug(slug)
  }

  executeCountPublished(): Promise<number> {
    return this.repository.countPublished()
  }

  executeCreate(data: Omit<DesignWorkEntity, 'id' | 'created_at' | 'updated_at'>): Promise<DesignWorkEntity> {
    return this.repository.create(data)
  }

  executeUpdate(id: string, data: Partial<DesignWorkEntity>): Promise<DesignWorkEntity> {
    return this.repository.update(id, data)
  }

  /** Moves an item one place up or down in the manual site order. */
  executeMove(id: string, direction: 'up' | 'down'): Promise<void> {
    return this.repository.move(id, direction)
  }

  executeDelete(id: string): Promise<void> {
    return this.repository.delete(id)
  }
}

export const designWorkUseCase = new DesignWorkUseCase()
