import { supabase } from '@/config/supabase'
import { BlogPostEntity } from '@/core/entities/content/BlogPostEntity'
import { IBlogPostRepository } from '@/core/interfaces/IBlogPostRepository'
import { BaseSupabaseDAO } from './BaseSupabaseDAO'

export class SupabaseBlogPostDAO
  extends BaseSupabaseDAO<BlogPostEntity>
  implements IBlogPostRepository
{
  constructor() {
    super(
      'blog_posts',
      ['title', 'slug', 'excerpt'],
      '*, category:blog_categories(*), author:users(*)',
      [
        { column: 'sort_order', ascending: true },
        { column: 'published_at', ascending: false }
      ]
    )
  }

  protected mapToEntity(data: any): BlogPostEntity {
    return new BlogPostEntity({
      ...data,
      category: data.category || undefined,
      author: data.author || undefined,
      published_at: data.published_at
        ? new Date(data.published_at)
        : undefined,
      created_at: data.created_at ? new Date(data.created_at) : undefined,
      updated_at: data.updated_at ? new Date(data.updated_at) : undefined
    })
  }

  async getLatestPublished(limit: number): Promise<BlogPostEntity[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select(this.selectQuery)
      .not('published_at', 'is', null)
      .lte('published_at', new Date().toISOString())
      .order('sort_order', { ascending: true })
      .order('published_at', { ascending: false })
      .limit(limit)
    if (error) throw new Error(error.message)
    return (data ?? []).map(row => this.mapToEntity(row))
  }
}
