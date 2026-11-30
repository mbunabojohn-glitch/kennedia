import { apiFetch, toQueryString } from './api.js'

// GET /api/saved - the signed-in seeker's bookmarks (paginated). Passing
// { ids: 1 } returns just the saved job ids.
export const fetchSavedJobs = (params = {}, options = {}) =>
  apiFetch(`/saved${toQueryString(params)}`, options)

// POST /api/saved/:jobId - save a job.
export const saveJob = (jobId) =>
  apiFetch(`/saved/${jobId}`, { method: 'POST' })

// DELETE /api/saved/:jobId - remove a saved job.
export const unsaveJob = (jobId) =>
  apiFetch(`/saved/${jobId}`, { method: 'DELETE' })
