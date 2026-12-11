import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { accountUseCase } from '@/domain/usecases/AccountUseCase'
import { AccountProfileUpdate } from '@/core/entities/AccountProfileEntity'
import { AUTH_KEYS } from './auth.viewmodel'

export const ACCOUNT_KEYS = {
  profile: ['account', 'profile'] as const
}

export const useAccountViewModel = () => {
  const queryClient = useQueryClient()

  const profile = useQuery({
    queryKey: ACCOUNT_KEYS.profile,
    queryFn: () => accountUseCase.executeGetMyProfile()
  })

  const updateProfile = useMutation({
    mutationFn: (data: AccountProfileUpdate) => accountUseCase.executeUpdateMyProfile(data),
    onSuccess: updated => {
      queryClient.setQueryData(ACCOUNT_KEYS.profile, updated)
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.user })
      toast.success('Perfil guardado')
    },
    onError: (error: Error) => toast.error(error.message)
  })

  const changePassword = useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) =>
      accountUseCase.executeChangePassword(current, next),
    onSuccess: () => toast.success('Password alterada'),
    onError: (error: Error) => toast.error(error.message)
  })

  return { profile, updateProfile, changePassword }
}
