import { ProjectEntity } from '@/core/entities/portfolio/ProjectEntity'
import { ApiRepository } from '@/modules/Api'
import { ListResponseType } from '@/types/IApiResponse'

export class ProjectUseCase {
  private repository = ApiRepository.projects

  async executeGetAll(
    limit?: number,
    offset?: number,
    searchTerm?: string,
    filters?: Partial<ProjectEntity>
  ): Promise<ListResponseType<ProjectEntity[]>> {
    return this.repository.getAll(limit, offset, searchTerm, filters)
  }

  /** Public site: only published projects. RLS enforces this for anonymous visitors too. */
  async executeGetPublished(
    limit?: number,
    offset?: number,
    filters?: Partial<ProjectEntity>
  ): Promise<ListResponseType<ProjectEntity[]>> {
    return this.repository.getAll(limit, offset, undefined, { ...filters, is_published: true })
  }

  async executeGetPublishedById(id: string): Promise<ProjectEntity | null> {
    const project = await this.repository.getById(id)
    return project?.is_published ? project : null
  }

  async executeSetPublished(id: string, isPublished: boolean): Promise<ProjectEntity> {
    return this.repository.update(id, { is_published: isPublished } as Partial<ProjectEntity>)
  }

  async executeGetById(id: string): Promise<ProjectEntity | null> {
    return this.repository.getById(id)
  }

  async executeGetBySlug(slug: string): Promise<ProjectEntity | null> {
    return this.repository.getOneByField('slug', slug)
  }

  async executeCreate(
    data: Omit<ProjectEntity, 'id' | 'created_at' | 'updated_at'>
  ): Promise<ProjectEntity> {
    return this.repository.create(data)
  }

  async executeUpdate(
    id: string,
    data: Partial<ProjectEntity>
  ): Promise<ProjectEntity> {
    return this.repository.update(id, data)
  }

  /** Moves an item one place up or down in the manual site order. */
  executeMove(id: string, direction: 'up' | 'down'): Promise<void> {
    return this.repository.move(id, direction)
  }

  async executeDelete(id: string): Promise<void> {
    return this.repository.delete(id)
  }
}

export const projectUseCase = new ProjectUseCase()
