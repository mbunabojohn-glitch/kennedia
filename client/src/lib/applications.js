import { apiFetch, toQueryString } from './api.js'

// POST /api/applications/start - begins (or resumes) a screening attempt.
// Returns { screening: false } for jobs without screening.
export const startApplication = (jobId) =>
  apiFetch('/applications/start', { method: 'POST', body: { jobId } })

// POST /api/applications/submit - scores the answers and files the application.
export const submitApplication = (payload) =>
  apiFetch('/applications/submit', { method: 'POST', body: payload })

// GET /api/applications/mine - the signed-in seeker's own applications.
export const fetchMyApplications = (params = {}, options = {}) =>
  apiFetch(`/applications/mine${toQueryString(params)}`, options)

// GET /api/jobs/:id/applications - the owner employer's applicants.
export const fetchJobApplications = (jobId, params = {}, options = {}) =>
  apiFetch(`/jobs/${jobId}/applications${toQueryString(params)}`, options)

// PATCH /api/applications/:id/status - shortlist or reject an applicant.
export const updateApplicationStatus = (id, status) =>
  apiFetch(`/applications/${id}/status`, { method: 'PATCH', body: { status } })
