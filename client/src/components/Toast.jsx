import { useEffect } from 'react'
import { useToastStore } from '../store/toastStore.js'

const TOAST_DURATION = 4000

// Small transient message pinned to the bottom of the screen.
function Toast() {
  const message = useToastStore((state) => state.message)
  const clear = useToastStore((state) => state.clear)

  // Auto-dismiss shortly after a message appears.
  useEffect(() => {
    if (!message) return undefined
    const timer = setTimeout(clear, TOAST_DURATION)
    return () => clearTimeout(timer)
  }, [message, clear])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-60 flex justify-center px-4"
    >
      <p className="pointer-events-auto max-w-full wrap-break-word rounded-full bg-brand-slate px-5 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-slate-900/20">
        {message}
      </p>
    </div>
  )
}

export default Toast
