import { useEffect } from 'react'

const SITE_NAME = 'Kennedia Jobs'

// Keeps the browser tab title in sync with the current page, e.g.
// "About us · Kennedia Jobs". Falls back to the site name when no title is given.
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE_NAME}` : SITE_NAME
    return () => {
      document.title = SITE_NAME
    }
  }, [title])
}
