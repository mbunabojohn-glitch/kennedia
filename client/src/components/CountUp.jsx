import { useEffect, useRef, useState } from 'react'
import { useReveal } from '../hooks/useReveal.js'

const DURATION = 1600

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Counts from 0 up to `value` over about 1.6s with an ease-out curve, starting
// the first time it scrolls into view (the shared IntersectionObserver hook).
// The real number is exposed through aria-label, and the animated digits are
// aria-hidden, so a screen reader announces the final value once. Reduced-motion
// users get the final number straight away.
function CountUp({ value }) {
  const { ref, isVisible } = useReveal()
  const [display, setDisplay] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    if (!isVisible) return undefined

    // If the value only arrives after the reveal, show it without restarting.
    if (startedRef.current) {
      setDisplay(value)
      return undefined
    }
    startedRef.current = true

    if (prefersReducedMotion()) {
      setDisplay(value)
      return undefined
    }

    let frame = 0
    const start = performance.now()
    const step = (now) => {
      const progress = Math.min((now - start) / DURATION, 1)
      const eased = 1 - (1 - progress) ** 3 // ease-out cubic
      setDisplay(Math.round(eased * value))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)

    return () => cancelAnimationFrame(frame)
  }, [isVisible, value])

  return (
    <span ref={ref} aria-label={value.toLocaleString('en-NG')}>
      <span aria-hidden="true">{display.toLocaleString('en-NG')}</span>
    </span>
  )
}

export default CountUp
