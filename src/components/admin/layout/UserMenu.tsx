import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ExternalLink, LogOut, Settings, User, type LucideIcon } from 'lucide-react'

type UserMenuProps = {
  name?: string
  email?: string
  avatarUrl?: string
  onSignOut: () => void
}

type MenuItem = { label: string; Icon: LucideIcon; onSelect: () => void; danger?: boolean }

const initialsOf = (name?: string, email?: string) => {
  const source = name?.trim() || email || 'RP'
  const parts = source.split(/[\s@.]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? 'R') + (parts[1]?.[0] ?? '')).toUpperCase()
}

/**
 * Avatar button with the account menu: Perfil, Configurações, Ver site, Sair.
 * Opens with click/Enter/Space/ArrowDown, moves with the arrow keys, closes
 * with Esc or a click outside, and gives focus back to the avatar.
 */
export function UserMenu({ name, email, avatarUrl, onSignOut }: UserMenuProps) {
  const navigate = useNavigate()
  const menuId = useId()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])

  const close = (restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) buttonRef.current?.focus()
  }

  const items: MenuItem[] = [
    { label: 'Perfil', Icon: User, onSelect: () => navigate('/admin/profile') },
    { label: 'Configurações', Icon: Settings, onSelect: () => navigate('/admin/settings') },
    { label: 'Ver site', Icon: ExternalLink, onSelect: () => window.open('/', '_blank', 'noopener') },
    { label: 'Sair', Icon: LogOut, onSelect: onSignOut, danger: true }
  ]

  useEffect(() => {
    if (!open) return
    itemRefs.current[0]?.focus()
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = itemRefs.current.findIndex(item => item === document.activeElement)
    const focusAt = (index: number) =>
      itemRefs.current[(index + items.length) % items.length]?.focus()
    if (event.key === 'ArrowDown') { event.preventDefault(); focusAt(current + 1) }
    else if (event.key === 'ArrowUp') { event.preventDefault(); focusAt(current - 1) }
    else if (event.key === 'Home') { event.preventDefault(); focusAt(0) }
    else if (event.key === 'End') { event.preventDefault(); focusAt(items.length - 1) }
    else if (event.key === 'Escape') { event.preventDefault(); close() }
    else if (event.key === 'Tab') setOpen(false)
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Menu da conta"
        onClick={() => setOpen(value => !value)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true) }
        }}
        className="flex items-center gap-2 rounded-full p-0.5 pr-2 transition-colors hover:bg-[var(--dash-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dash-accent)]"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <span className="dash-avatar !h-8 !w-8 text-xs">{initialsOf(name, email)}</span>
        )}
        <span className="hidden max-w-[140px] truncate text-sm font-medium md:block" style={{ color: 'var(--dash-text)' }}>
          {name || 'Admin'}
        </span>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Conta"
          onKeyDown={onMenuKeyDown}
          className="dash-menu absolute right-0 top-[calc(100%+8px)] z-50 w-60 overflow-hidden rounded-xl py-1.5"
        >
          <div className="border-b px-4 pb-3 pt-2" style={{ borderColor: 'var(--dash-border-visible)' }}>
            <p className="truncate text-sm font-semibold" style={{ color: 'var(--dash-text)' }}>{name || 'Admin'}</p>
            <p className="truncate font-mono text-xs" style={{ color: 'var(--dash-text-muted)' }}>{email || '—'}</p>
          </div>
          {items.map((item, index) => (
            <button
              key={item.label}
              ref={element => { itemRefs.current[index] = element }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => { close(false); item.onSelect() }}
              className={`dash-menu-item ${item.danger ? 'dash-menu-item-danger' : ''} ${index === items.length - 1 ? 'mt-1 border-t' : ''}`}
            >
              <item.Icon size={16} aria-hidden />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
