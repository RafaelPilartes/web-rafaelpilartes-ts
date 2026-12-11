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
}

export type AccountProfileUpdate = Pick<AccountProfileEntity, 'name' | 'avatarUrl' | 'bio' | 'links'>
