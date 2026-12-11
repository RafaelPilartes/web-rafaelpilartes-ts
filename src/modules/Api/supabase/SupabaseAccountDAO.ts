import { supabase } from '@/config/supabase'
import { IAccountRepository } from '@/core/interfaces/IAccountRepository'
import { AccountProfileEntity, AccountProfileUpdate } from '@/core/entities/AccountProfileEntity'

export class SupabaseAccountDAO implements IAccountRepository {
  private async currentAuthUser() {
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user) throw new Error('Sessão expirada. Entra de novo.')
    return data.user
  }

  private toEntity(row: any, email: string): AccountProfileEntity {
    return {
      id: row.id,
      email,
      name: row.name ?? '',
      avatarUrl: row.avatar_url ?? '',
      bio: row.bio ?? '',
      links: row.links ?? {},
      supportsBioAndLinks: Object.prototype.hasOwnProperty.call(row, 'bio')
    }
  }

  async getMyProfile(): Promise<AccountProfileEntity> {
    const user = await this.currentAuthUser()
    const { data, error } = await supabase.from('users').select('*').eq('id', user.id).maybeSingle()
    if (error) throw new Error(error.message)
    return this.toEntity(data ?? { id: user.id, name: user.user_metadata?.name ?? '' }, user.email ?? '')
  }

  async updateMyProfile(update: AccountProfileUpdate): Promise<AccountProfileEntity> {
    const user = await this.currentAuthUser()
    const current = await this.getMyProfile()

    const payload: Record<string, unknown> = {
      name: update.name.trim(),
      avatar_url: update.avatarUrl || null,
      updated_at: new Date().toISOString()
    }
    if (current.supportsBioAndLinks) {
      payload.bio = update.bio.trim() || null
      payload.links = update.links
    }

    const { data, error } = await supabase.from('users').update(payload).eq('id', user.id).select('*').single()
    if (error) throw new Error(error.message)

    // Keep the session metadata in sync so the top bar shows the new name/photo.
    await supabase.auth.updateUser({ data: { name: payload.name, avatar_url: payload.avatar_url } })
    return this.toEntity(data, user.email ?? '')
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.currentAuthUser()
    if (!user.email) throw new Error('Conta sem email associado.')

    const { error: verifyError } = await supabase.auth.signInWithPassword({ email: user.email, password: currentPassword })
    if (verifyError) throw new Error('A password atual não está correta.')

    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw new Error(error.message)
  }
}
