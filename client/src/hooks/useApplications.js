import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  fetchJobApplications,
  fetchMyApplications,
} from '../lib/applications.js'

// Root key for every application query; mutations invalidate ['applications'].
export const MY_APPLICATIONS_QUERY_KEY = ['applications', 'mine']

// GET /api/applications/mine - the signed-in seeker's applications. Only runs
// when `enabled` is true (the job details page enables it for seekers only).
export function useMyApplications({ enabled = true } = {}) {
  return useQuery({
    queryKey: MY_APPLICATIONS_QUERY_KEY,
    queryFn: ({ signal }) => fetchMyApplications({}, { signal }),
    enabled,
  })
}

// GET /api/jobs/:id/applications - paginated applicant list for one job.
// `sort` is "score" (quiz) or "cvScore" (CV match).
export function useJobApplications(jobId, page = 1, sort = 'score') {
  return useQuery({
    queryKey: ['applications', 'job', jobId, page, sort],
    queryFn: ({ signal }) =>
      fetchJobApplications(jobId, { page, sort }, { signal }),
    enabled: Boolean(jobId),
    placeholderData: keepPreviousData,
  })
}
