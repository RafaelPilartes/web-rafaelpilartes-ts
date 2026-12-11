import { DesignWorkBlockEntity } from '@/core/entities/content/DesignWorkBlockEntity'
import { IBaseRepository } from './IBaseRepository'

export interface IDesignWorkBlockRepository extends IBaseRepository<DesignWorkBlockEntity> {
  /** Blocks of one work in display order (RLS hides drafts from visitors). */
  getByWork(workId: string): Promise<DesignWorkBlockEntity[]>
  /** Saves a new order: `ids[i]` gets position i. */
  reorder(ids: string[]): Promise<void>
}
