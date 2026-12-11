import { supabase } from '@/config/supabase'
import { TechnologyEntity } from '@/core/entities/portfolio/TechnologyEntity'
import { ITechnologyRepository, TechnologyUsage } from '@/core/interfaces/ITechnologyRepository'
import { BaseSupabaseDAO } from './BaseSupabaseDAO'

export class SupabaseTechnologyDAO
  extends BaseSupabaseDAO<TechnologyEntity>
  implements ITechnologyRepository
{
  constructor() {
    super('technologies', ['name'])
  }

  protected mapToEntity(data: any): TechnologyEntity {
    return new TechnologyEntity({
      ...data,
      start_date: data.start_date ? new Date(data.start_date) : undefined,
      created_at: data.created_at ? new Date(data.created_at) : undefined,
      updated_at: data.updated_at ? new Date(data.updated_at) : undefined
    })
  }

  async getUsage(): Promise<TechnologyUsage[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('name, project_technologies(projects(id, slug, title, title_pt, is_published))')
    if (error) throw new Error(error.message)
    return (data ?? []).map((row: any) => ({
      name: row.name,
      projects: (row.project_technologies ?? [])
        .map((link: any) => link.projects)
        .filter((project: any) => project?.is_published)
        .map(({ id, slug, title, title_pt }: any) => ({ id, slug, title, title_pt }))
    }))
  }
}
