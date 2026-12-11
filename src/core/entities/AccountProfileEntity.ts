export interface AccountProfileLinks {
  github?: string
  linkedin?: string
  instagram?: string
  website?: string
}

/** The signed-in admin's own profile (row in public.users + auth email). */
export interface AccountProfileEntity {
  id: string
  email: string
  name: string
  avatarUrl: string
  bio: string
  links: AccountProfileLinks
  /** False until the pending `bio`/`links` columns exist in public.users. */
  supportsBioAndLinks: boolean
}

export type AccountProfileUpdate = Pick<AccountProfileEntity, 'name' | 'avatarUrl' | 'bio' | 'links'>
