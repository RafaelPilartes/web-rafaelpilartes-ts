import { supabase } from '@/config/supabase'
import { IBaseRepository } from '@/core/interfaces/IBaseRepository'
import { ListResponseType } from '@/types/IApiResponse'
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export abstract class BaseSupabaseDAO<
  T extends { id: string }
> implements IBaseRepository<T> {
  constructor(
    protected readonly tableName: string,
    protected readonly searchColumns: string[] = [],
    protected readonly selectQuery: string = '*',
    /** Default list order, e.g. manual `sort_order` first, then newest. */
    protected readonly orderBy: { column: string; ascending: boolean }[] = []
  ) {}

  /** Applies the default list order to a query. */
  protected applyOrder(query: any) {
    for (const { column, ascending } of this.orderBy)
      query = query.order(column, { ascending, nullsFirst: false })
    return query
  }

  /**
   * Moves one row up or down in the manual order (`sort_order`) and renumbers
   * the whole table 1..n so positions stay unique. Tables here are small.
   */
  async move(id: string, direction: 'up' | 'down'): Promise<void> {
    const { data, error } = await this.applyOrder(
      supabase.from(this.tableName).select('id')
    )
    if (error) throw new Error(error.message)
    const ids: string[] = (data ?? []).map((row: { id: string }) => row.id)
    const from = ids.indexOf(id)
    const to = direction === 'up' ? from - 1 : from + 1
    if (from < 0 || to < 0 || to >= ids.length) return
    ;[ids[from], ids[to]] = [ids[to], ids[from]]
    const results = await Promise.all(
      ids.map((rowId, index) =>
        supabase.from(this.tableName).update({ sort_order: index + 1 } as any).eq('id', rowId)
      )
    )
    const failed = results.find(result => result.error)
    if (failed?.error) throw new Error(failed.error.message)
  }

  protected abstract mapToEntity(data: any): T

  async getAll(
    limit?: number,
    offset?: number,
    searchTerm?: string,
    filters?: Partial<T>
  ): Promise<ListResponseType<T[]>> {
    let query = supabase
      .from(this.tableName)
      .select(this.selectQuery, { count: 'exact' })

    if (limit !== undefined)
      query = query.range(offset || 0, (offset || 0) + limit - 1)

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) query = query.eq(key, value)
      })
    }

    if (searchTerm && this.searchColumns.length > 0) {
      const orFilter = this.searchColumns
        .map(col => `${col}.ilike.%${searchTerm}%`)
        .join(',')
      query = query.or(orFilter)
    }

    query = this.applyOrder(query)

    const { data, error, count } = await query

    if (error) throw new Error(error.message)

    const entities = data.map(item => this.mapToEntity(item))

    return {
      data: entities,
      pagination: {
        limit: limit || null,
        offset: offset || 0,
        count: entities.length,
        total: count || undefined
      }
    }
  }

  async getById(id: string): Promise<T | null> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select(this.selectQuery)
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') return null // Not found
      throw new Error(error.message)
    }

    return this.mapToEntity(data)
  }

  async getAllByField(
    field: keyof T,
    value: any,
    limit?: number,
    offset?: number
  ): Promise<ListResponseType<T[]>> {
    let query = supabase
      .from(this.tableName)
      .select(this.selectQuery, { count: 'exact' })
      .eq(field as string, value)
    query = this.applyOrder(query)

    if (limit !== undefined)
      query = query.range(offset || 0, (offset || 0) + limit - 1)

    const { data, error, count } = await query

    if (error) throw new Error(error.message)

    const entities = data.map(item => this.mapToEntity(item))

    return {
      data: entities,
      pagination: {
        limit: limit || null,
        offset: offset || 0,
        count: entities.length,
        total: count || undefined
      }
    }
  }

  async getOneByField(field: string, value: any): Promise<T | null> {
    const { data, error } = await supabase
      .from(this.tableName)
      .select(this.selectQuery)
      .eq(field, value)
      .maybeSingle()

    if (error) throw new Error(error.message)
    return data ? this.mapToEntity(data) : null
  }

  async create(data: Omit<T, 'id' | 'created_at' | 'updated_at'>): Promise<T> {
    const { data: created, error } = await supabase
      .from(this.tableName)
      .insert(data as any)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return this.mapToEntity(created)
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    const { data: updated, error } = await supabase
      .from(this.tableName)
      .update(data as any)
      .eq('id', id)
      .select()
      .single()

    if (error) throw new Error(error.message)
    return this.mapToEntity(updated)
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from(this.tableName).delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  listenById(
    id: string,
    onUpdate: (data: T) => void,
    onError?: (err: Error) => void
  ): () => void {
    const channel = supabase
      .channel(`public:${this.tableName}:id=${id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: this.tableName,
          filter: `id=eq.${id}`
        },
        (payload: RealtimePostgresChangesPayload<any>) => {
          if (payload.new) onUpdate(this.mapToEntity(payload.new))
        }
      )
      .subscribe((status, err) => {
        if (status === 'CHANNEL_ERROR' && onError)
          onError(err || new Error('Channel error'))
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }

  listenByField(
    field: keyof T,
    value: string,
    onUpdate: (data: T) => void,
    onError?: (err: Error) => void
  ): () => void {
    const channel = supabase
      .channel(`public:${this.tableName}:${String(field)}=${value}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: this.tableName,
          filter: `${String(field)}=eq.${value}`
        },
        (payload: RealtimePostgresChangesPayload<any>) => {
          if (payload.new) onUpdate(this.mapToEntity(payload.new))
        }
      )
      .subscribe((status, err) => {
        if (status === 'CHANNEL_ERROR' && onError)
          onError(err || new Error('Channel error'))
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }

  listenAllByField(
    field: keyof T,
    value: any,
    onUpdate: (data: T[]) => void,
    onError?: (err: Error) => void,
    options?: {
      limit?: number
      orderBy?: keyof T
      orderDirection?: 'asc' | 'desc'
    }
  ): () => void {
    const channel = supabase
      .channel(
        `public:${this.tableName}:all_by_field:${String(field)}=${value}`
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: this.tableName,
          filter: `${String(field)}=eq.${value}`
        },
        async () => {
          try {
            const result = await this.getAllByField(
              field,
              value,
              options?.limit
            )
            onUpdate(result.data)
          } catch (err) {
            if (onError) onError(err as Error)
          }
        }
      )
      .subscribe((status, err) => {
        if (status === 'CHANNEL_ERROR' && onError)
          onError(err || new Error('Channel error'))
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }

  listenAll(
    onUpdate: (data: T[]) => void,
    onError?: (err: Error) => void,
    options?: {
      filters?: Partial<T>
      limit?: number
      orderBy?: keyof T
      orderDirection?: 'asc' | 'desc'
    }
  ): () => void {
    const channel = supabase
      .channel(`public:${this.tableName}:all`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: this.tableName },
        async () => {
          try {
            const result = await this.getAll(
              options?.limit,
              0,
              undefined,
              options?.filters
            )
            onUpdate(result.data)
          } catch (err) {
            if (onError) onError(err as Error)
          }
        }
      )
      .subscribe((status, err) => {
        if (status === 'CHANNEL_ERROR' && onError)
          onError(err || new Error('Channel error'))
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }
}
