import { supabase } from '@/config/supabase'
import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { IDesignWorkRepository } from '@/core/interfaces/IDesignWorkRepository'
import { BaseSupabaseDAO } from './BaseSupabaseDAO'

export class SupabaseDesignWorkDAO
  extends BaseSupabaseDAO<DesignWorkEntity>
  implements IDesignWorkRepository
{
  constructor() {
    super('design_works', ['title', 'client_name'], '*', [ { column: 'sort_order', ascending: true }, { column: 'created_at', ascending: false } ])
  }

  protected mapToEntity(data: any): DesignWorkEntity {
    return new DesignWorkEntity({
      ...data,
      created_at: data.created_at ? new Date(data.created_at) : undefined,
      updated_at: data.updated_at ? new Date(data.updated_at) : undefined
    })
  }

  async getPublished(limit?: number): Promise<DesignWorkEntity[]> {
    let query = supabase
      .from(this.tableName)
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
    if (limit) query = query.limit(limit)
    const { data, error } = await query
    if (error) throw new Error(error.message)
    return (data ?? []).map(row => this.mapToEntity(row))
  }

  async getPublishedBySlug(slug: string): Promise<DesignWorkEntity | null> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return data ? this.mapToEntity(data) : null
  }

  async countPublished(): Promise<number> {
    const { count, error } = await supabase
      .from(this.tableName)
      .select('id', { count: 'exact', head: true })
      .eq('is_published', true)
    if (error) throw new Error(error.message)
    return count ?? 0
  }
}
