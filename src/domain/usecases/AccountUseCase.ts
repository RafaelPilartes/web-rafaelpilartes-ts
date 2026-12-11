import { ApiRepository } from '@/modules/Api'
import { AccountProfileEntity, AccountProfileUpdate } from '@/core/entities/AccountProfileEntity'

export const MIN_PASSWORD_LENGTH = 8

export class AccountUseCase {
  private repository = ApiRepository.account

  async executeGetMyProfile(): Promise<AccountProfileEntity> {
    return this.repository.getMyProfile()
  }

  async executeUpdateMyProfile(data: AccountProfileUpdate): Promise<AccountProfileEntity> {
    if (!data.name.trim()) throw new Error('O nome é obrigatório.')
    return this.repository.updateMyProfile(data)
  }

  async executeChangePassword(currentPassword: string, newPassword: string): Promise<void> {
    if (newPassword.length < MIN_PASSWORD_LENGTH)
      throw new Error(`A nova password precisa de pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`)
    if (newPassword === currentPassword) throw new Error('A nova password tem de ser diferente da atual.')
    return this.repository.changePassword(currentPassword, newPassword)
  }
}

export const accountUseCase = new AccountUseCase()
