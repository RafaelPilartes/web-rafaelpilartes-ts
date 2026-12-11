import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { designWorkUseCase } from '@/domain/usecases/DesignWorkUseCase'
import { DesignWorkEntity } from '@/core/entities/content/DesignWorkEntity'
import { DesignWorkKind } from '@/types/database/content'

export const DESIGN_WORK_KEYS = {
  all: ['design-works'] as const,
  list: (filters: string) => [...DESIGN_WORK_KEYS.all, 'list', { filters }] as const,
  published: (limit?: number) => [...DESIGN_WORK_KEYS.all, 'published', { limit }] as const,
  byId: (id: string) => [...DESIGN_WORK_KEYS.all, 'id', id] as const,
  bySlug: (slug: string) => [...DESIGN_WORK_KEYS.all, 'slug', slug] as const,
  publishedCount: () => [...DESIGN_WORK_KEYS.all, 'published-count'] as const
}

/** Public site: published works only. */
export const usePublishedDesignWorks = (limit?: number) =>
  useQuery({
    queryKey: DESIGN_WORK_KEYS.published(limit),
    queryFn: () => designWorkUseCase.executeGetPublished(limit),
    staleTime: 5 * 60 * 1000
  })

export const usePublishedDesignWork = (slug: string | undefined) =>
  useQuery({
    queryKey: DESIGN_WORK_KEYS.bySlug(slug ?? ''),
    queryFn: () => designWorkUseCase.executeGetPublishedBySlug(slug ?? ''),
    enabled: !!slug,
    staleTime: 5 * 60 * 1000
  })

/** Admin: one work by id, drafts included. */
export const useDesignWorkById = (id: string | undefined) =>
  useQuery({
    queryKey: DESIGN_WORK_KEYS.byId(id ?? ''),
    queryFn: () => designWorkUseCase.executeGetById(id ?? ''),
    enabled: !!id
  })

/** True once at least one work is published (menu link + home section). */
export const useHasPublishedDesign = () => {
  const { data } = useQuery({
    queryKey: DESIGN_WORK_KEYS.publishedCount(),
    queryFn: () => designWorkUseCase.executeCountPublished(),
    staleTime: 5 * 60 * 1000
  })
  return (data ?? 0) > 0
}

/** Admin: list (drafts included) and CRUD. */
export const useDesignWorkViewModel = () => {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: DESIGN_WORK_KEYS.all })

  const getAllDesignWorks = (limit?: number, offset?: number, searchTerm?: string, kind?: DesignWorkKind) =>
    useQuery({
      queryKey: DESIGN_WORK_KEYS.list(JSON.stringify({ limit, offset, searchTerm, kind })),
      queryFn: () => designWorkUseCase.executeGetAll(limit, offset, searchTerm, kind ? { kind } : undefined)
    })

  const createMutation = useMutation({
    mutationFn: (data: Omit<DesignWorkEntity, 'id' | 'created_at' | 'updated_at'>) => designWorkUseCase.executeCreate(data),
    onSuccess: () => {
      invalidate()
      toast.success('Trabalho de design criado')
    },
    onError: (error: Error) => toast.error(`Erro: ${error.message}`)
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DesignWorkEntity> }) => designWorkUseCase.executeUpdate(id, data),
    onSuccess: () => {
      invalidate()
      toast.success('Trabalho de design atualizado')
    },
    onError: (error: Error) => toast.error(`Erro: ${error.message}`)
  })

  const moveMutation = useMutation({
    mutationFn: ({ id, direction }: { id: string; direction: 'up' | 'down' }) =>
      designWorkUseCase.executeMove(id, direction),
    onSuccess: () => invalidate(),
    onError: (error: Error) => toast.error(`Erro ao mudar a ordem: ${error.message}`)
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => designWorkUseCase.executeDelete(id),
    onSuccess: () => {
      invalidate()
      toast.success('Trabalho de design removido')
    },
    onError: (error: Error) => toast.error(`Erro: ${error.message}`)
  })

  return {
    getAllDesignWorks,
    createDesignWork: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateDesignWork: updateMutation.mutateAsync,
    moveDesignWork: moveMutation.mutateAsync,
    isMoving: moveMutation.isPending,
    deleteDesignWork: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending
  }
}
