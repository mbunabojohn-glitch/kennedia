import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchSavedJobs } from '../lib/savedJobs.js'

// Every saved-jobs query shares the ['saved'] root key so one write can
// refresh both the id set and the paginated list.
export const SAVED_IDS_QUERY_KEY = ['saved', 'ids']

// The set of saved job ids for the current seeker. Drives the bookmark state
// on job cards without loading every saved job.
export function useSavedJobIds({ enabled = true } = {}) {
  return useQuery({
    queryKey: SAVED_IDS_QUERY_KEY,
    queryFn: ({ signal }) => fetchSavedJobs({ ids: 1 }, { signal }),
    enabled,
    select: (data) => new Set(data?.ids ?? []),
  })
}

// GET /api/saved - the paginated list for the /saved-jobs page.
export function useSavedJobs(page = 1) {
  return useQuery({
    queryKey: ['saved', 'list', page],
    queryFn: ({ signal }) => fetchSavedJobs({ page }, { signal }),
    placeholderData: keepPreviousData,
  })
}
