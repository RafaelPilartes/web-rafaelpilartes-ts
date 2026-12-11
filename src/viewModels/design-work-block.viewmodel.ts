import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { designWorkBlockUseCase } from '@/domain/usecases/DesignWorkBlockUseCase'
import { DesignBlockData, DesignBlockType } from '@/types/database/content'

export const DESIGN_BLOCK_KEYS = {
  all: ['design-work-blocks'] as const,
  byWork: (workId: string) => [...DESIGN_BLOCK_KEYS.all, workId] as const
}

/** Blocks of one case, in order (public page and admin editor). */
export const useDesignWorkBlocks = (workId: string | undefined) =>
  useQuery({
    queryKey: DESIGN_BLOCK_KEYS.byWork(workId ?? ''),
    queryFn: () => designWorkBlockUseCase.executeGetByWork(workId ?? ''),
    enabled: !!workId,
    staleTime: 60 * 1000
  })

/** Admin: add, edit, reorder and delete blocks of one work. */
export const useDesignWorkBlockEditor = (workId: string) => {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: DESIGN_BLOCK_KEYS.byWork(workId) })
  const onError = (error: Error) => toast.error(`Erro: ${error.message}`)

  const addMutation = useMutation({
    mutationFn: ({ types, startAt }: { types: DesignBlockType[]; startAt: number }) =>
      designWorkBlockUseCase.executeCreateMany(workId, types, startAt),
    onSuccess: (_, { types }) => {
      invalidate()
      toast.success(types.length > 1 ? `${types.length} blocos adicionados` : 'Bloco adicionado')
    },
    onError
  })

  const saveMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: DesignBlockData }) => designWorkBlockUseCase.executeUpdate(id, { data }),
    onSuccess: () => {
      invalidate()
      toast.success('Bloco guardado')
    },
    onError
  })

  const reorderMutation = useMutation({
    mutationFn: (ids: string[]) => designWorkBlockUseCase.executeReorder(ids),
    onSuccess: invalidate,
    onError
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => designWorkBlockUseCase.executeDelete(id),
    onSuccess: () => {
      invalidate()
      toast.success('Bloco apagado')
    },
    onError
  })

  return {
    addBlocks: addMutation.mutateAsync,
    isAdding: addMutation.isPending,
    saveBlock: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
    reorderBlocks: reorderMutation.mutateAsync,
    deleteBlock: deleteMutation.mutateAsync
  }
}
