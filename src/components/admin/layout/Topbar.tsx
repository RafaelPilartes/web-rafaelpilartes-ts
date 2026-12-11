import { useNavigate } from 'react-router-dom'
import { ExternalLink, Menu } from 'lucide-react'
import { useAuthViewModel } from '@/viewModels/auth.viewmodel'
import { useAccountViewModel } from '@/viewModels/account.viewmodel'
import { Breadcrumbs } from './Breadcrumbs'
import { UserMenu } from './UserMenu'

type TopbarProps = {
  /** Opens the sidebar drawer below lg. */
  onOpenSidebar: () => void
}

/** Path on the left, "Ver site" and the account menu on the right. */
export function Topbar({ onOpenSidebar }: TopbarProps) {
  const navigate = useNavigate()
  const { useCurrentUser, logout } = useAuthViewModel()
  const { data: user } = useCurrentUser()
  const { profile } = useAccountViewModel()

  const handleSignOut = async () => {
    await logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <header
      className="sticky top-0 z-30 flex shrink-0 items-center gap-3 px-4 sm:px-6"
      style={{
        height: 'var(--dash-topbar-h)',
        background: 'rgb(var(--color-canvas) / 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--dash-border-visible)'
      }}
    >
      <button
        type="button"
        onClick={onOpenSidebar}
        aria-label="Abrir o menu"
        className="dash-btn dash-btn-ghost dash-btn-icon lg:hidden"
      >
        <Menu size={18} />
      </button>

      <div className="min-w-0 flex-1">
        <Breadcrumbs />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="dash-btn dash-btn-ghost dash-btn-sm hidden sm:inline-flex"
        >
          Ver site <ExternalLink size={14} aria-hidden />
        </a>
        <UserMenu
          name={profile.data?.name || user?.user_metadata?.name}
          email={user?.email}
          avatarUrl={profile.data?.avatarUrl || user?.user_metadata?.avatar_url}
          onSignOut={handleSignOut}
        />
      </div>
    </header>
  )
}
