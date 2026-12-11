import { useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useAccountViewModel } from '@/viewModels/account.viewmodel'
import { MIN_PASSWORD_LENGTH } from '@/domain/usecases/AccountUseCase'
import { TableDensity, usePanelPreferences } from '@/lib/hooks/usePanelPreferences'

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  error?: string
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="dash-form-group">
      <label htmlFor={id} className="dash-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className="dash-input pr-10"
          value={value}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={e => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setVisible(v => !v)}
          aria-label={visible ? 'Esconder password' : 'Mostrar password'}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1"
          style={{ color: 'var(--dash-text-muted)' }}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error && <p id={`${id}-error`} className="dash-error-text">{error}</p>}
    </div>
  )
}

function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium" style={{ color: 'var(--dash-text)' }}>{label}</label>
        <p className="dash-hint">{hint}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
        style={{ background: checked ? 'var(--dash-accent)' : 'var(--dash-surface-hover)', border: '1px solid var(--dash-border-visible)' }}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
      </button>
    </div>
  )
}

export default function SettingsPage() {
  const { changePassword } = useAccountViewModel()
  const { preferences, updatePreferences } = usePanelPreferences()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const errors = {
    current: !current ? 'Escreve a password atual.' : undefined,
    next: next.length < MIN_PASSWORD_LENGTH ? `Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` : undefined,
    confirm: confirm !== next ? 'As passwords não coincidem.' : undefined
  }
  const hasErrors = Object.values(errors).some(Boolean)

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (hasErrors) return
    changePassword.mutate(
      { current, next },
      {
        onSuccess: () => {
          setCurrent('')
          setNext('')
          setConfirm('')
          setSubmitted(false)
        }
      }
    )
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="dash-page-title">Configurações</h1>
        <p className="dash-page-subtitle">Password da conta e preferências do painel.</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="dash-card-static flex flex-col gap-5 p-5 sm:p-6" aria-labelledby="settings-password">
        <div>
          <h2 id="settings-password" className="text-base font-semibold" style={{ color: 'var(--dash-text)' }}>Mudar password</h2>
          <p className="dash-hint">Confirmamos a password atual antes de guardar a nova.</p>
        </div>
        <PasswordField id="pw-current" label="Password atual" value={current} onChange={setCurrent} autoComplete="current-password" error={submitted ? errors.current : undefined} />
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordField id="pw-next" label="Nova password" value={next} onChange={setNext} autoComplete="new-password" error={submitted ? errors.next : undefined} />
          <PasswordField id="pw-confirm" label="Confirmar nova password" value={confirm} onChange={setConfirm} autoComplete="new-password" error={submitted ? errors.confirm : undefined} />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="dash-btn dash-btn-primary dash-btn-sm" disabled={changePassword.isPending}>
            {changePassword.isPending ? 'A guardar…' : 'Mudar password'}
          </button>
        </div>
      </form>

      <section className="dash-card-static flex flex-col p-5 sm:p-6" aria-labelledby="settings-panel">
        <h2 id="settings-panel" className="text-base font-semibold" style={{ color: 'var(--dash-text)' }}>Preferências do painel</h2>
        <p className="dash-hint mb-2">Ficam guardadas neste browser.</p>
        <div className="divide-y" style={{ borderColor: 'var(--dash-border-visible)' }}>
          <Toggle
            id="pref-sidebar"
            label="Barra lateral recolhida"
            hint="Em ecrã largo, mostra só os ícones."
            checked={preferences.sidebarCollapsed}
            onChange={value => updatePreferences({ sidebarCollapsed: value })}
          />
          <Toggle
            id="pref-motion"
            label="Reduzir animações"
            hint="Desliga transições e animações do painel."
            checked={preferences.reduceMotion}
            onChange={value => updatePreferences({ reduceMotion: value })}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--dash-text)' }}>Densidade das tabelas</p>
              <p className="dash-hint">Compacta mostra mais linhas no ecrã.</p>
            </div>
            <div role="radiogroup" aria-label="Densidade das tabelas" className="flex gap-1">
              {(['comfortable', 'compact'] as TableDensity[]).map(option => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={preferences.density === option}
                  onClick={() => updatePreferences({ density: option })}
                  className={`dash-btn dash-btn-sm ${preferences.density === option ? 'dash-btn-primary' : 'dash-btn-ghost'}`}
                >
                  {option === 'comfortable' ? 'Normal' : 'Compacta'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
