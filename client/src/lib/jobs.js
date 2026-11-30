import { apiFetch, toQueryString } from './api.js'

// GET /api/jobs/mine - the signed-in employer's own listings (role-guarded).
export const fetchMyJobs = (params = {}, options = {}) =>
  apiFetch(`/jobs/mine${toQueryString(params)}`, options)

// POST /api/jobs - employers only.
export const createJob = (payload) =>
  apiFetch('/jobs', { method: 'POST', body: payload })

// PUT /api/jobs/:id - the server checks the job belongs to the caller.
export const updateJob = (id, payload) =>
  apiFetch(`/jobs/${id}`, { method: 'PUT', body: payload })

// DELETE /api/jobs/:id - the server checks the job belongs to the caller.
export const deleteJob = (id) =>
  apiFetch(`/jobs/${id}`, { method: 'DELETE' })
