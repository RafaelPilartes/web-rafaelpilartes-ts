import { ApiRepository } from '@/modules/Api'
import { DashboardSummaryEntity } from '@/core/entities/DashboardSummaryEntity'

export class DashboardUseCase {
  private repository = ApiRepository.dashboard

  async executeGetSummary(): Promise<DashboardSummaryEntity> {
    return this.repository.getSummary()
  }
}

export const dashboardUseCase = new DashboardUseCase()
