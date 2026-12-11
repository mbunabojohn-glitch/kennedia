import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  deleteTalentProfile,
  fetchMyTalentProfile,
  updateTalentConsent,
} from '../lib/talent.js'

export const TALENT_PROFILE_QUERY_KEY = ['talent', 'me']

// GET /api/talent/me - the signed-in seeker's own pool entry.
export function useMyTalentProfile() {
  return useQuery({
    queryKey: TALENT_PROFILE_QUERY_KEY,
    queryFn: ({ signal }) => fetchMyTalentProfile({ signal }),
  })
}

// PATCH /api/talent/me/consent - withdraw or give consent.
export function useUpdateTalentConsent() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (consent) => updateTalentConsent(consent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TALENT_PROFILE_QUERY_KEY })
    },
  })
}

// DELETE /api/talent/me - remove the profile from the database.
export function useDeleteTalentProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => deleteTalentProfile(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TALENT_PROFILE_QUERY_KEY })
    },
  })
}
