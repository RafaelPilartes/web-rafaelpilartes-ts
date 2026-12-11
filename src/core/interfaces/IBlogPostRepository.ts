import { BlogPostEntity } from '@/core/entities/content/BlogPostEntity'
import { IBaseRepository } from './IBaseRepository'

export interface IBlogPostRepository extends IBaseRepository<BlogPostEntity> {
  /** Most recent published posts (published_at set and not in the future), newest first. */
  getLatestPublished(limit: number): Promise<BlogPostEntity[]>
}
