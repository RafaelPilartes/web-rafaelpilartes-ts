import { AccountProfileEntity, AccountProfileUpdate } from '@/core/entities/AccountProfileEntity'

export interface IAccountRepository {
  getMyProfile(): Promise<AccountProfileEntity>
  updateMyProfile(data: AccountProfileUpdate): Promise<AccountProfileEntity>
  /** Verifies the current password before setting the new one. */
  changePassword(currentPassword: string, newPassword: string): Promise<void>
}
