import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { BrandLogo } from '@/components/common/BrandLogo'
import {
  PenTool,
  LayoutDashboard,
  FileText,
  FolderOpen,
  Briefcase,
  Award,
  Code2,
  Wrench,
  MessageSquare,
  Users,
  Star,
  Shield,
  ChevronLeft,
  ChevronDown,
  Tag,
  Settings
} from 'lucide-react'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  /** Drawer state below lg. */
  mobileOpen: boolean
  onCloseMobile: () => void
}

interface NavGroup {
  label: string
  items: NavItem[]
}

interface NavItem {
  icon: React.ElementType
  label: string
  path: string
  children?: { label: string; path: string }[]
}

const navigation: NavGroup[] = [
  {
    label: 'Geral',
    items: [{ icon: LayoutDashboard, label: 'Painel', path: '/admin' }]
  },
  {
    label: 'Blog',
    items: [
      {
        icon: FileText,
        label: 'Artigos',
        path: '/admin/blog',
        children: [
          { label: 'Todos os artigos', path: '/admin/blog' },
          { label: 'Novo artigo', path: '/admin/blog/new' }
        ]
      },
      { icon: Tag, label: 'Categorias', path: '/admin/categories' }
    ]
  },
  {
    label: 'Portefólio',
    items: [
      { icon: FolderOpen, label: 'Projetos', path: '/admin/projects' },
      { icon: PenTool, label: 'Design', path: '/admin/design' },
      { icon: Code2, label: 'Tecnologias', path: '/admin/technologies' },
      { icon: Award, label: 'Certificados', path: '/admin/certificates' },
      { icon: Briefcase, label: 'Experiências', path: '/admin/experiences' }
    ]
  },
  {
    label: 'Conteúdo',
    items: [
      { icon: Wrench, label: 'Serviços', path: '/admin/services' },
      {
        icon: MessageSquare,
        label: 'Testemunhos',
        path: '/admin/testimonials'
      },
      { icon: Users, label: 'Clientes', path: '/admin/customers' },
      { icon: Star, label: 'Qualidades', path: '/admin/qualities' }
    ]
  },
  {
    label: 'Sistema',
    items: [
      { icon: Shield, label: 'Administradores', path: '/admin/admins' },
      { icon: Settings, label: 'Configurações', path: '/admin/settings' }
    ]
  }
]

export function Sidebar({ collapsed: collapsedPreference, onToggle, mobileOpen, onCloseMobile }: SidebarProps) {
  const location = useLocation()
  const [expandedMenus, setExpandedMenus] = useState<string[]>([])
  const isDesktop = useIsDesktop()
  // The drawer on small screens always shows labels.
  const collapsed = isDesktop && collapsedPreference

  const toggleMenu = (path: string) => {
    setExpandedMenus(prev =>
      prev.includes(path) ? prev.filter(p => p !== path) : [...prev, path]
    )
  }

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin'
    return location.pathname.startsWith(path)
  }

  return (
    <>
    {/* Drawer backdrop (below lg) */}
    {mobileOpen && (
      <button
        type="button"
        aria-label="Fechar o menu"
        onClick={onCloseMobile}
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
      />
    )}
    <aside
      aria-label="Navegação do painel"
      className={`fixed left-0 top-0 z-50 flex h-screen max-w-[85vw] flex-col dash-scroll transition-transform duration-200 lg:z-40 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      style={{
        width: collapsed
          ? 'var(--dash-sidebar-collapsed)'
          : 'var(--dash-sidebar-w)',
        background: 'var(--dash-surface)',
        borderRight: '1px solid var(--dash-border-visible)',
        transition: 'width var(--dash-transition)'
      }}
    >
      {/* Collapse toggle — discreet button on the sidebar edge */}
      <button
        onClick={onToggle}
        className="dash-collapse-toggle !hidden lg:!flex"
        title={collapsed ? 'Expandir' : 'Recolher'}
        aria-label={collapsed ? 'Expandir a barra lateral' : 'Recolher a barra lateral'}
      >
        <ChevronLeft
          size={14}
          style={{ transform: collapsed ? 'rotate(180deg)' : 'none' }}
        />
      </button>

      {/* Logo */}
      <div
        className={`flex items-center gap-3 shrink-0 ${collapsed ? 'justify-center px-0' : 'px-5'}`}
        style={{
          height: 'var(--dash-topbar-h)',
          borderBottom: '1px solid var(--dash-border-visible)'
        }}
      >
        <BrandLogo variant="app-icon" height={36} alt="Rafael Pilartes" />
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-w-0"
          >
            <p
              className="font-semibold text-sm leading-tight whitespace-nowrap"
              style={{ color: 'var(--dash-text)' }}
            >
              Rafael CMS
            </p>
            <p
              className="text-[11px] whitespace-nowrap"
              style={{ color: 'var(--dash-text-faint)' }}
            >
              Content Manager
            </p>
          </motion.div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 dash-scroll">
        {navigation.map(group => (
          <div key={group.label} className="mb-6">
            {!collapsed && (
              <p className="dash-nav-group-label">{group.label}</p>
            )}
            <div className="flex flex-col gap-0.5">
              {group.items.map(item => (
                <div key={item.path}>
                  {item.children ? (
                    <>
                      <button
                        onClick={() => toggleMenu(item.path)}
                        title={collapsed ? item.label : undefined}
                        className={`dash-nav-item ${isActive(item.path) ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`}
                      >
                        <item.icon size={18} className="shrink-0" />
                        {!collapsed && (
                          <>
                            <span className="flex-1 text-left">
                              {item.label}
                            </span>
                            <ChevronDown
                              size={14}
                              className="transition-transform"
                              style={{
                                transform: expandedMenus.includes(item.path)
                                  ? 'rotate(180deg)'
                                  : 'rotate(0deg)'
                              }}
                            />
                          </>
                        )}
                      </button>
                      <AnimatePresence>
                        {!collapsed && expandedMenus.includes(item.path) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden ml-5 pl-3 mt-0.5"
                            style={{
                              borderLeft: '1px solid var(--dash-border)'
                            }}
                          >
                            {item.children.map(child => (
                              <NavLink
                                key={child.path}
                                to={child.path}
                                end={child.path === item.path}
                                className={({ isActive: active }) =>
                                  `dash-nav-subitem ${active ? 'active' : ''}`
                                }
                              >
                                {child.label}
                              </NavLink>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  ) : (
                    <NavLink
                      to={item.path}
                      end={item.path === '/admin'}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive: active }) =>
                        `dash-nav-item ${active ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`
                      }
                    >
                      {({ isActive: active }) => (
                        <>
                          {active && (
                            <motion.div
                              layoutId="sidebar-active"
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                              style={{ background: 'var(--dash-accent)' }}
                            />
                          )}
                          <item.icon size={18} className="shrink-0" />
                          {!collapsed && <span>{item.label}</span>}
                        </>
                      )}
                    </NavLink>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </nav>

    </aside>
    </>
  )
}

/** True from the lg breakpoint (1024px) up. */
function useIsDesktop() {
  const query = '(min-width: 1024px)'
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return matches
}
