import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Scrolls to the top when the route changes, and when a link to the current
 * page is clicked again. Query-string-only changes (filters, search,
 * pagination kept in the URL) do not reset the scroll position.
 */
function ScrollToTop() {
  const { pathname, search, key } = useLocation()
  const previous = useRef({ pathname, search })

  useEffect(() => {
    const queryOnlyChange =
      previous.current.pathname === pathname && previous.current.search !== search
    previous.current = { pathname, search }
    if (queryOnlyChange) return

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname, search, key])

  return null
}

export default ScrollToTop
