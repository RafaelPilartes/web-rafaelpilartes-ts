import { useCallback } from 'react'
import { parsePage, useUrlState } from './useUrlState'

/**
 * Pagination + search state for admin tables, stored in the URL.
 * The URL uses 1-based `page`, `size` and `q`; the table works with a
 * 0-based page index. Paging pushes history, typing in search replaces it.
 */
export function useListUrlState(defaultPageSize: number) {
  const [state, setState] = useUrlState({
    page: '1',
    size: String(defaultPageSize),
    q: ''
  })

  const parsedSize = Number.parseInt(state.size, 10)
  const pageSize = Number.isFinite(parsedSize) && parsedSize > 0 ? parsedSize : defaultPageSize

  const setPage = useCallback((index: number) => setState({ page: index + 1 }), [setState])
  const setPageSize = useCallback(
    (size: number) => setState({ size, page: null }),
    [setState]
  )
  const setSearch = useCallback(
    (term: string) => setState({ q: term, page: null }, { replace: true }),
    [setState]
  )

  return {
    page: parsePage(state.page) - 1,
    pageSize,
    search: state.q,
    setPage,
    setPageSize,
    setSearch
  }
}
