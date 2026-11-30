import { useQuery } from '@tanstack/react-query'
import { fetchAlerts } from '../lib/alerts.js'

// Every alert query shares this key; mutations invalidate ['alerts'].
export const ALERTS_QUERY_KEY = ['alerts']

// GET /api/alerts - the signed-in seeker's own alerts.
export function useAlerts() {
  return useQuery({
    queryKey: ALERTS_QUERY_KEY,
    queryFn: ({ signal }) => fetchAlerts({ signal }),
  })
}
