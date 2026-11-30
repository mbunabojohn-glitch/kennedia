import { useCallback, useEffect, useRef, useState } from 'react'
import { googleLogin } from '../lib/auth.js'

const GSI_SRC = 'https://accounts.google.com/gsi/client'

// Loads the Google Identity Services script once and reuses it.
let gsiPromise = null

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (gsiPromise) return gsiPromise

  gsiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = GSI_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      gsiPromise = null
      reject(new Error('Could not load Google sign-in. Please try again.'))
    }
    document.head.appendChild(script)
  })

  return gsiPromise
}

// Renders the official "Continue with Google" button. When `role` is given it
// is sent to POST /api/auth/google as the requested role; omit it to send none.
function GoogleButton({ role, onSuccess, onError }) {
  const containerRef = useRef(null)
  const [width, setWidth] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Kept in a ref so the button isn't re-initialised when props change.
  const latest = useRef({ role, onSuccess, onError })

  useEffect(() => {
    latest.current = { role, onSuccess, onError }
  })

  // Track the available width so the button fills the card responsively.
  useEffect(() => {
    const element = containerRef.current
    if (!element) return undefined
    const measure = () => setWidth(element.offsetWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const handleCredential = useCallback(async (response) => {
    if (!response?.credential) return
    const { role: requestedRole, onSuccess: onDone, onError: onFail } =
      latest.current
    onFail?.('')
    setIsSubmitting(true)
    try {
      const data = await googleLogin({
        credential: response.credential,
        ...(requestedRole ? { role: requestedRole } : {}),
      })
      onDone?.(data?.user ?? null)
    } catch (error) {
      onFail?.(error?.message || 'Google sign-in failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }, [])

  // Initialise Google Identity Services and render the official button.
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || !width) return undefined

    let cancelled = false
    loadGoogleScript()
      .then(() => {
        const googleId = window.google?.accounts?.id
        if (cancelled || !googleId || !containerRef.current) return
        googleId.initialize({ client_id: clientId, callback: handleCredential })
        containerRef.current.replaceChildren()
        googleId.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          logo_alignment: 'left',
          width: Math.min(Math.max(Math.round(width), 200), 400),
        })
      })
      .catch((error) => {
        if (!cancelled) latest.current.onError?.(error.message)
      })

    return () => {
      cancelled = true
    }
  }, [width, handleCredential])

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="flex min-h-[44px] w-full justify-center"
      />
      {isSubmitting && (
        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-emerald/20 border-t-brand-emerald" />
        </div>
      )}
    </div>
  )
}

export default GoogleButton
