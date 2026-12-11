import { useCallback, useEffect, useState } from 'react'

export type TableDensity = 'comfortable' | 'compact'

export type PanelPreferences = {
  /** Sidebar starts collapsed on desktop. */
  sidebarCollapsed: boolean
  /** Row height in admin tables. */
  density: TableDensity
  /** Turn off non-essential animation in the panel. */
  reduceMotion: boolean
}

const STORAGE_KEY = 'rp-admin-preferences'
const CHANGE_EVENT = 'rp-admin-preferences-change'

export const DEFAULT_PANEL_PREFERENCES: PanelPreferences = {
  sidebarCollapsed: false,
  density: 'comfortable',
  reduceMotion: false
}

const read = (): PanelPreferences => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULT_PANEL_PREFERENCES, ...JSON.parse(raw) } : DEFAULT_PANEL_PREFERENCES
  } catch {
    return DEFAULT_PANEL_PREFERENCES
  }
}

/**
 * Admin panel preferences, stored in this browser only (no database).
 * Every component using the hook stays in sync through a window event.
 */
export function usePanelPreferences() {
  const [preferences, setPreferences] = useState<PanelPreferences>(read)

  useEffect(() => {
    const sync = () => setPreferences(read())
    window.addEventListener(CHANGE_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const updatePreferences = useCallback((patch: Partial<PanelPreferences>) => {
    const next = { ...read(), ...patch }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])

  return { preferences, updatePreferences }
}
