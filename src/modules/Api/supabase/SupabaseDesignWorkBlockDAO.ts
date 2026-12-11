import { supabase } from '@/config/supabase'
import { DesignWorkBlockEntity } from '@/core/entities/content/DesignWorkBlockEntity'
import { IDesignWorkBlockRepository } from '@/core/interfaces/IDesignWorkBlockRepository'
import { BaseSupabaseDAO } from './BaseSupabaseDAO'

export class SupabaseDesignWorkBlockDAO
  extends BaseSupabaseDAO<DesignWorkBlockEntity>
  implements IDesignWorkBlockRepository
{
  constructor() {
    super('design_work_blocks')
  }

  protected mapToEntity(data: any): DesignWorkBlockEntity {
    return new DesignWorkBlockEntity({
      ...data,
      created_at: data.created_at ? new Date(data.created_at) : undefined,
      updated_at: data.updated_at ? new Date(data.updated_at) : undefined
    })
  }

  async getByWork(workId: string): Promise<DesignWorkBlockEntity[]> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select('*')
      .eq('work_id', workId)
      .order('position', { ascending: true })
    if (error) throw new Error(error.message)
    return (data ?? []).map(row => this.mapToEntity(row))
  }

  async reorder(ids: string[]): Promise<void> {
    const results = await Promise.all(
      ids.map((id, position) => supabase.from(this.tableName).update({ position }).eq('id', id))
    )
    const failed = results.find(result => result.error)
    if (failed?.error) throw new Error(failed.error.message)
  }
}
