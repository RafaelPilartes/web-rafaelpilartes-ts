import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { IBaseRepository } from './IBaseRepository'

export interface IDesignWorkRepository extends IBaseRepository<DesignWorkEntity> {
  /** Published works for the public site, in display order. */
  getPublished(limit?: number): Promise<DesignWorkEntity[]>
  /** One published work by slug, or null (drafts are never returned). */
  getPublishedBySlug(slug: string): Promise<DesignWorkEntity | null>
  /** Number of published works; the menu and home section hide at 0. */
  countPublished(): Promise<number>
}
