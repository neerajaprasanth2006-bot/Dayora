import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * When the route changes, start at the top of the page.
 * If the URL contains a #section, smooth-scroll to that section instead.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.slice(1))
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
