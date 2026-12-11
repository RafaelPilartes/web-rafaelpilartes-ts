import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectUseCase } from '@/domain/usecases/ProjectUseCase'
import { ProjectEntity } from '@/core/entities/portfolio/ProjectEntity'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import { localizeProject } from '@/domain/i18n/localizeProject'

export const PROJECT_KEYS = {
  all: ['projects'] as const,
  lists: () => [...PROJECT_KEYS.all, 'list'] as const,
  list: (filters: string) => [...PROJECT_KEYS.lists(), { filters }] as const,
  details: () => [...PROJECT_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...PROJECT_KEYS.details(), id] as const
}

export const useProjectViewModel = () => {
  const queryClient = useQueryClient()

  const getAllProjects = (limit?: number, offset?: number, searchTerm?: string, filters?: Partial<ProjectEntity>) => {
    return useQuery({
      queryKey: PROJECT_KEYS.list(JSON.stringify({ limit, offset, searchTerm, filters })),
      queryFn: () => projectUseCase.executeGetAll(limit, offset, searchTerm, filters)
    })
  }

  /** Public site: published projects with text in the current language. */
  const getPublishedProjects = (limit?: number, offset?: number, filters?: Partial<ProjectEntity>) => {
    const { i18n } = useTranslation()
    return useQuery({
      queryKey: PROJECT_KEYS.list(JSON.stringify({ published: true, limit, offset, filters })),
      queryFn: () => projectUseCase.executeGetPublished(limit, offset, filters),
      select: response => ({
        ...response,
        data: response.data.map(project => localizeProject(project, i18n.language))
      })
    })
  }

  const getPublishedProjectById = (id: string) => {
    const { i18n } = useTranslation()
    return useQuery({
      queryKey: [...PROJECT_KEYS.detail(id), 'published'],
      queryFn: () => projectUseCase.executeGetPublishedById(id),
      select: project => (project ? localizeProject(project, i18n.language) : null),
      enabled: !!id
    })
  }

  const getProjectById = (id: string) => {
    return useQuery({
      queryKey: PROJECT_KEYS.detail(id),
      queryFn: () => projectUseCase.executeGetById(id),
      enabled: !!id
    })
  }

  const createMutation = useMutation({
    mutationFn: (data: Omit<ProjectEntity, 'id' | 'created_at' | 'updated_at'>) =>
      projectUseCase.executeCreate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all })
      toast.success('Projeto criado com sucesso')
    },
    onError: (error: Error) => toast.error(`Erro ao criar projeto: ${error.message}`)
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProjectEntity> }) =>
      projectUseCase.executeUpdate(id, data),
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all })
      queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.detail(data.id) })
      toast.success('Projeto atualizado com sucesso')
    },
    onError: (error: Error) => toast.error(`Erro ao atualizar projeto: ${error.message}`)
  })

  const publishMutation = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      projectUseCase.executeSetPublished(id, isPublished),
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all })
      toast.success(data.is_published ? 'Projeto publicado' : 'Projeto passou a rascunho')
    },
    onError: (error: Error) => toast.error(`Erro ao mudar o estado: ${error.message}`)
  })

  const moveMutation = useMutation({
    mutationFn: ({ id, direction }: { id: string; direction: 'up' | 'down' }) =>
      projectUseCase.executeMove(id, direction),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all }),
    onError: (error: Error) => toast.error(`Erro ao mudar a ordem: ${error.message}`)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectUseCase.executeDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT_KEYS.all })
      toast.success('Projeto removido com sucesso')
    },
    onError: (error: Error) => toast.error(`Erro ao remover projeto: ${error.message}`)
  })

  return {
    getAllProjects, getProjectById, getPublishedProjects, getPublishedProjectById,
    setProjectPublished: publishMutation.mutateAsync, isPublishing: publishMutation.isPending,
    createProject: createMutation.mutateAsync, isCreating: createMutation.isPending,
    updateProject: updateMutation.mutateAsync, isUpdating: updateMutation.isPending,
    moveProject: moveMutation.mutateAsync, isMoving: moveMutation.isPending,
    deleteProject: deleteMutation.mutateAsync, isDeleting: deleteMutation.isPending
  }
}
