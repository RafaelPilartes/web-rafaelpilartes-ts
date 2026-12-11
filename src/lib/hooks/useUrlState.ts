import { useCallback, useMemo, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

export type UrlStateValue = string | number | null | undefined
export type UrlStateOptions = {
  /** Replace the current history entry instead of pushing a new one. */
  replace?: boolean
}

/**
 * Keeps a set of string values in the URL query string.
 *
 * - A value equal to its default (or empty/null) is removed from the URL,
 *   so the default state always has a clean URL.
 * - Updates read the live `window.location.search`, so several calls in the
 *   same tick (e.g. "change page size" then "go to page 1") compose correctly.
 * - Callers decide push vs replace: navigation-like changes push, typing in a
 *   search box should replace.
 */
export function useUrlState<K extends string>(defaults: Record<K, string>) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const defaultsRef = useRef(defaults)
  defaultsRef.current = defaults

  const values = useMemo(() => {
    const result = {} as Record<K, string>
    for (const key of Object.keys(defaultsRef.current) as K[]) {
      result[key] = searchParams.get(key) ?? defaultsRef.current[key]
    }
    return result
  }, [searchParams])

  const setValues = useCallback(
    (patch: Partial<Record<K, UrlStateValue>>, options: UrlStateOptions = {}) => {
      const next = new URLSearchParams(window.location.search)
      for (const [key, raw] of Object.entries(patch) as [K, UrlStateValue][]) {
        const value = raw === null || raw === undefined ? '' : String(raw)
        if (value === '' || value === defaultsRef.current[key]) next.delete(key)
        else next.set(key, value)
      }
      const query = next.toString()
      if (`?${query}` === window.location.search || (!query && !window.location.search)) return
      navigate(
        { search: query ? `?${query}` : '', hash: window.location.hash },
        { replace: options.replace ?? false, preventScrollReset: true }
      )
    },
    [navigate]
  )

  return [values, setValues] as const
}

/** Parses a 1-based page number from the URL, falling back to 1. */
export const parsePage = (value: string): number => {
  const page = Number.parseInt(value, 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}
