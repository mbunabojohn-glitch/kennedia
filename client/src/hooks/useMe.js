import { useQuery } from '@tanstack/react-query'
import { fetchMe } from '../lib/auth.js'
import { useAuthStore } from '../store/authStore.js'

export const ME_QUERY_KEY = ['auth', 'me']

// Restores the session on page refresh: calls GET /api/auth/me and mirrors the
// result into the auth store. A 401 is an expected "signed out" state, not an
// error, so it resolves to null instead of throwing.
export function useMe() {
  const setUser = useAuthStore((state) => state.setUser)

  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: async ({ signal }) => {
      try {
        const data = await fetchMe({ signal })
        const user = data?.user ?? null
        setUser(user)
        return user
      } catch (error) {
        if (error?.status === 401) {
          setUser(null)
          return null
        }
        throw error
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}
