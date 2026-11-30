import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '../lib/api.js'

// GET /api/stats - public counts for the home page.
export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: ({ signal }) => apiFetch('/stats', { signal }),
  })
}
