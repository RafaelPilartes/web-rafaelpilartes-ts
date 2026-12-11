import { useEffect, useState, type FormEvent } from 'react'
import { RefreshCw } from 'lucide-react'
import { useAccountViewModel } from '@/viewModels/account.viewmodel'
import { ImageUploader } from '@/components/admin/ui/ImageUploader'
import { AccountProfileLinks, AccountProfileUpdate } from '@/core/entities/AccountProfileEntity'

const BIO_MAX = 280
const LINK_FIELDS: { key: keyof AccountProfileLinks; label: string; placeholder: string }[] = [
  { key: 'github', label: 'GitHub', placeholder: 'https://github.com/…' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/…' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/…' },
  { key: 'website', label: 'Outro link', placeholder: 'https://…' }
]

const EMPTY: AccountProfileUpdate = { name: '', avatarUrl: '', bio: '', links: {} }

export default function ProfilePage() {
  const { profile, updateProfile } = useAccountViewModel()
  const { data, isLoading, isError, refetch } = profile
  const [form, setForm] = useState<AccountProfileUpdate>(EMPTY)

  useEffect(() => {
    if (data) setForm({ name: data.name, avatarUrl: data.avatarUrl, bio: data.bio, links: data.links })
  }, [data])

  const dirty = !!data && JSON.stringify(form) !== JSON.stringify({ name: data.name, avatarUrl: data.avatarUrl, bio: data.bio, links: data.links })
  const extendedDisabled = !data?.supportsBioAndLinks

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    updateProfile.mutate(form)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="dash-page-title">Perfil</h1>
        <p className="dash-page-subtitle">O teu nome, foto, bio e links.</p>
      </div>

      {isLoading ? (
        <div className="dash-card-static flex flex-col gap-4 p-6" aria-busy="true">
          <div className="dash-skeleton h-20 w-20 rounded-full" />
          <div className="dash-skeleton h-10 w-full rounded" />
          <div className="dash-skeleton h-24 w-full rounded" />
        </div>
      ) : isError || !data ? (
        <div className="dash-card-static flex flex-col items-start gap-3 p-6" role="alert">
          <p style={{ color: 'var(--dash-text)' }}>Não foi possível carregar o perfil.</p>
          <button type="button" className="dash-btn dash-btn-secondary dash-btn-sm" onClick={() => refetch()}>
            <RefreshCw size={14} /> Tentar de novo
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="dash-card-static flex flex-col gap-6 p-5 sm:p-6">
          <div className="grid gap-6 sm:grid-cols-[180px_minmax(0,1fr)]">
            <div className="dash-form-group">
              <span className="dash-label">Foto</span>
              <ImageUploader
                value={form.avatarUrl}
                onChange={url => setForm(f => ({ ...f, avatarUrl: url }))}
                bucket="images"
                path="profile"
              />
            </div>

            <div className="flex min-w-0 flex-col gap-5">
              <div className="dash-form-group">
                <label htmlFor="profile-name" className="dash-label dash-label-required">Nome</label>
                <input
                  id="profile-name"
                  className="dash-input"
                  value={form.name}
                  required
                  autoComplete="name"
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="dash-form-group">
                <label htmlFor="profile-email" className="dash-label">Email</label>
                <input id="profile-email" className="dash-input" value={data.email} readOnly disabled />
                <p className="dash-hint">O email da conta não se muda aqui.</p>
              </div>
            </div>
          </div>

          {extendedDisabled && (
            <p className="dash-badge dash-badge-warning self-start !whitespace-normal !py-2 text-left leading-relaxed">
              Bio e links ficam disponíveis depois de aplicar a migração pendente
              (supabase/pending/users-profile-bio-links.sql).
            </p>
          )}

          <fieldset disabled={extendedDisabled} className="flex flex-col gap-5 disabled:opacity-60">
            <div className="dash-form-group">
              <label htmlFor="profile-bio" className="dash-label">
                Bio <span style={{ color: 'var(--dash-text-faint)' }}>(opcional)</span>
              </label>
              <textarea
                id="profile-bio"
                className="dash-input min-h-[110px]"
                maxLength={BIO_MAX}
                value={form.bio}
                onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              />
              <p className="dash-hint text-right">{form.bio.length}/{BIO_MAX}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {LINK_FIELDS.map(link => (
                <div key={link.key} className="dash-form-group">
                  <label htmlFor={`profile-${link.key}`} className="dash-label">
                    {link.label} <span style={{ color: 'var(--dash-text-faint)' }}>(opcional)</span>
                  </label>
                  <input
                    id={`profile-${link.key}`}
                    type="url"
                    inputMode="url"
                    className="dash-input"
                    placeholder={link.placeholder}
                    value={form.links[link.key] ?? ''}
                    onChange={e => setForm(f => ({ ...f, links: { ...f.links, [link.key]: e.target.value } }))}
                  />
                </div>
              ))}
            </div>
          </fieldset>

          <div className="flex justify-end gap-2 border-t pt-5" style={{ borderColor: 'var(--dash-border-visible)' }}>
            <button
              type="button"
              className="dash-btn dash-btn-secondary dash-btn-sm"
              disabled={!dirty || updateProfile.isPending}
              onClick={() => setForm({ name: data.name, avatarUrl: data.avatarUrl, bio: data.bio, links: data.links })}
            >
              Repor
            </button>
            <button type="submit" className="dash-btn dash-btn-primary dash-btn-sm" disabled={!dirty || updateProfile.isPending}>
              {updateProfile.isPending ? 'A guardar…' : 'Guardar perfil'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
