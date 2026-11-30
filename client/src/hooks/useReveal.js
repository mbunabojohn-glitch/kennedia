import { useEffect, useRef, useState } from 'react'

// Reveals an element once, the first time it scrolls into view.
//
// Content that is already on screen when the page loads (above the fold) is
// shown straight away with no fade, so nothing the visitor can already see is
// held back or animated on first paint. Everything below the fold plays the
// fade + slide-up the first time it is scrolled to.
export function useReveal() {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)
  // True when the element was already in view on the first observation, which
  // means it is above the fold: reveal it instantly instead of animating.
  const [isInstant, setIsInstant] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined

    let isFirstCallback = true

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          if (isFirstCallback) setIsInstant(true)
          setIsVisible(true)
          observer.disconnect()
        }
        isFirstCallback = false
      },
      { threshold: 0, rootMargin: '0px 0px -60px 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return { ref, isVisible, isInstant }
}
