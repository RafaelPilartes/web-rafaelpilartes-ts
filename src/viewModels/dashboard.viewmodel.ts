import { useQuery } from '@tanstack/react-query'
import { dashboardUseCase } from '@/domain/usecases/DashboardUseCase'

export const DASHBOARD_KEYS = {
  summary: ['dashboard', 'summary'] as const
}

export const useDashboardViewModel = () => {
  const summary = useQuery({
    queryKey: DASHBOARD_KEYS.summary,
    queryFn: () => dashboardUseCase.executeGetSummary(),
    staleTime: 30_000
  })

  return { summary }
}
