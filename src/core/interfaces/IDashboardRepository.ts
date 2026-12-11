import { DashboardSummaryEntity } from '@/core/entities/DashboardSummaryEntity'

export interface IDashboardRepository {
  getSummary(): Promise<DashboardSummaryEntity>
}
