import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authUseCase } from '@/domain/usecases/AuthUseCase'
import { toast } from 'sonner'

// Supabase Auth returns English messages; map the common ones to Portuguese for the UI.
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Email ou palavra-passe incorretos.',
  'Email not confirmed': 'O email ainda não foi confirmado.',
  'User already registered': 'Já existe uma conta com este email.'
}

const toAuthMessage = (error: Error) =>
  AUTH_ERROR_MESSAGES[error.message] ?? error.message

export const AUTH_KEYS = {
  user: ['auth', 'user'] as const
}

export const useAuthViewModel = () => {
  const queryClient = useQueryClient()

  const useCurrentUser = () => {
    return useQuery({
      queryKey: AUTH_KEYS.user,
      queryFn: async () => {
        const response = await authUseCase.executeGetCurrentUser()
        return response.data
      }
    })
  }

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: any) =>
      authUseCase.executeSignIn(email, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.user })
      toast.success('Sessão iniciada com sucesso')
    },
    onError: (error: Error) => {
      toast.error(`Erro ao iniciar sessão: ${toAuthMessage(error)}`)
    }
  })

  const registerMutation = useMutation({
    mutationFn: ({ email, password, data }: any) =>
      authUseCase.executeSignUp(email, password, data),
    onSuccess: () => {
      toast.success('Cadastro realizado com sucesso. Verifique seu e-mail.')
    },
    onError: (error: Error) => {
      toast.error(`Erro ao criar conta: ${toAuthMessage(error)}`)
    }
  })

  const logoutMutation = useMutation({
    mutationFn: () => authUseCase.executeSignOut(),
    onSuccess: () => {
      queryClient.setQueryData(AUTH_KEYS.user, null)
      toast.success('Logout realizado com sucesso')
    },
    onError: (error: Error) => {
      toast.error(`Erro ao fazer logout: ${error.message}`)
    }
  })

  return {
    useCurrentUser,
    getCurrentUser: () => authUseCase.executeGetCurrentUser(),
    onAuthStateChange: (callback: (event: string, user: any | null) => void) =>
      authUseCase.onAuthStateChange(callback),
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending
  }
}
