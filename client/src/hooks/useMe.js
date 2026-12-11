import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchMe, updateProfile } from '../lib/auth.js'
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

// PATCH /api/auth/me - saves the user's display name and keeps the cached
// session (and the auth store) in step so the navbar updates straight away.
export function useUpdateProfileName() {
  const queryClient = useQueryClient()
  const setUser = useAuthStore((state) => state.setUser)

  return useMutation({
    mutationFn: (name) => updateProfile({ name }),
    onSuccess: (data) => {
      const user = data?.user ?? null
      if (!user) return
      setUser(user)
      queryClient.setQueryData(ME_QUERY_KEY, user)
    },
  })
}
