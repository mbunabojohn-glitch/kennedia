import { apiFetch, toQueryString } from './api.js'

// POST /api/applications/start - begins (or resumes) a screening attempt.
// Returns { screening: false } for jobs without screening.
export const startApplication = (jobId) =>
  apiFetch('/applications/start', { method: 'POST', body: { jobId } })

// POST /api/applications/submit - scores the answers and files the application.
// When a CV is attached the payload goes up as multipart form data; otherwise
// plain JSON is used.
export const submitApplication = ({ cvFile, ...payload }) => {
  if (!cvFile) {
    return apiFetch('/applications/submit', { method: 'POST', body: payload })
  }

  const form = new FormData()
  form.append('jobId', payload.jobId)
  if (payload.attemptId) form.append('attemptId', payload.attemptId)
  form.append('answers', JSON.stringify(payload.answers ?? []))
  form.append('coverNote', payload.coverNote ?? '')
  form.append('consentToPool', String(Boolean(payload.consentToPool)))
  form.append('cv', cvFile)
  return apiFetch('/applications/submit', { method: 'POST', body: form })
}

// GET /api/applications/mine - the signed-in seeker's own applications.
export const fetchMyApplications = (params = {}, options = {}) =>
  apiFetch(`/applications/mine${toQueryString(params)}`, options)

// GET /api/jobs/:id/applications - the owner employer's applicants.
// `params.sort` is either "score" (quiz) or "cvScore" (CV match).
export const fetchJobApplications = (jobId, params = {}, options = {}) =>
  apiFetch(`/jobs/${jobId}/applications${toQueryString(params)}`, options)

// PATCH /api/applications/:id/status - shortlist or reject an applicant.
export const updateApplicationStatus = (id, status) =>
  apiFetch(`/applications/${id}/status`, { method: 'PATCH', body: { status } })
