import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { apiFetch, toQueryString } from '../lib/api.js'

// GET /api/jobs - paginated + filtered list.
export function useJobs(filters = {}) {
  return useQuery({
    queryKey: ['jobs', filters],
    queryFn: ({ signal }) =>
      apiFetch(`/jobs${toQueryString(filters)}`, { signal }),
    placeholderData: keepPreviousData,
  })
}

// GET /api/jobs/:id
export function useJob(id) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: ({ signal }) => apiFetch(`/jobs/${id}`, { signal }),
    enabled: Boolean(id),
  })
}
