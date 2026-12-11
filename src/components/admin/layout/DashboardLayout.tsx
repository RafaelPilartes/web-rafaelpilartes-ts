import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { usePanelPreferences } from '@/lib/hooks/usePanelPreferences'
import '@/styles/dashboard.css'

export function DashboardLayout() {
  const { preferences, updatePreferences } = usePanelPreferences()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const collapsed = preferences.sidebarCollapsed

  // The drawer closes whenever the route changes.
  useEffect(() => setMobileOpen(false), [pathname])

  return (
    <MotionConfig reducedMotion={preferences.reduceMotion ? 'always' : 'user'}>
      <div
        className={`dash-grid-bg min-h-screen overflow-x-clip ${preferences.density === 'compact' ? 'dash-density-compact' : ''} ${preferences.reduceMotion ? 'dash-reduce-motion' : ''}`}
        style={{ fontFamily: "'Poppins', sans-serif" }}
      >
        <Sidebar
          collapsed={collapsed}
          onToggle={() => updatePreferences({ sidebarCollapsed: !collapsed })}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div
          className={`flex min-h-screen min-w-0 flex-col transition-[margin] duration-200 ${
            collapsed ? 'lg:ml-[var(--dash-sidebar-collapsed)]' : 'lg:ml-[var(--dash-sidebar-w)]'
          }`}
        >
          <Topbar onOpenSidebar={() => setMobileOpen(true)} />

          <main className="min-w-0 flex-1 p-4 sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </MotionConfig>
  )
}
