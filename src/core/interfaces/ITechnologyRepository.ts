import { TechnologyEntity } from '@/core/entities/portfolio/TechnologyEntity'
import { IBaseRepository } from './IBaseRepository'

/** A technology and the published projects that use it. */
export interface TechnologyUsage {
  name: string
  projects: { id: string; slug: string; title: string; title_pt: string | null }[]
}

export interface ITechnologyRepository extends IBaseRepository<TechnologyEntity> {
  /** Every technology with its published projects (project_technologies). */
  getUsage(): Promise<TechnologyUsage[]>
}
