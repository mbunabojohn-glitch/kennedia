import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchMyJobs } from '../lib/jobs.js'

// Root key for the employer's own listings; invalidating ['jobs'] covers it.
export const MY_JOBS_QUERY_KEY = ['jobs', 'mine']

// GET /api/jobs/mine - paginated (10 per page), newest first.
export function useMyJobs(page = 1) {
  return useQuery({
    queryKey: [...MY_JOBS_QUERY_KEY, page],
    queryFn: ({ signal }) => fetchMyJobs({ page }, { signal }),
    placeholderData: keepPreviousData,
  })
}

// A single owned job, screening pool and correct answers included. This is the
// only source of the full pool, which the edit form needs.
export function useOwnedJob(id) {
  return useQuery({
    queryKey: [...MY_JOBS_QUERY_KEY, 'one', id],
    queryFn: ({ signal }) => fetchMyJobs({ id }, { signal }),
    enabled: Boolean(id),
    select: (data) => data?.jobs?.[0] ?? null,
  })
}
