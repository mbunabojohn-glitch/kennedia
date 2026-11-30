import { Navigate } from 'react-router-dom'
import { useMe } from '../hooks/useMe.js'
import { useAuthStore } from '../store/authStore.js'

// Sends signed-out visitors to /login. With a `role` prop it also keeps users
// who are signed in but in the wrong role out of the page.
function ProtectedRoute({ role, children }) {
  const { isPending } = useMe()
  const user = useAuthStore((state) => state.user)

  // Wait for GET /api/auth/me before deciding, so a refresh isn't mistaken
  // for a signed-out visitor.
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-emerald/20 border-t-brand-emerald" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/jobs" replace />

  return children
}

export default ProtectedRoute
