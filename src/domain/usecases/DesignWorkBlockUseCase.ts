import { DesignWorkBlockEntity } from '@/core/entities/content/DesignWorkBlockEntity'
import { ApiRepository } from '@/modules/Api'
import { DesignBlockType } from '@/types/database/content'

export class DesignWorkBlockUseCase {
  private repository = ApiRepository.designWorkBlocks

  executeGetByWork(workId: string): Promise<DesignWorkBlockEntity[]> {
    return this.repository.getByWork(workId)
  }

  executeCreate(data: Omit<DesignWorkBlockEntity, 'id' | 'created_at' | 'updated_at'>): Promise<DesignWorkBlockEntity> {
    return this.repository.create(data)
  }

  /** Appends one empty block of each type, in order, after `startAt`. */
  async executeCreateMany(workId: string, types: DesignBlockType[], startAt: number): Promise<void> {
    for (const [index, type] of types.entries()) {
      await this.repository.create({ work_id: workId, type, position: startAt + index, data: {} } as any)
    }
  }

  executeUpdate(id: string, data: Partial<DesignWorkBlockEntity>): Promise<DesignWorkBlockEntity> {
    return this.repository.update(id, data)
  }

  executeReorder(ids: string[]): Promise<void> {
    return this.repository.reorder(ids)
  }

  executeDelete(id: string): Promise<void> {
    return this.repository.delete(id)
  }
}

export const designWorkBlockUseCase = new DesignWorkBlockUseCase()
