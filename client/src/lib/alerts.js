import { apiFetch } from './api.js'

// GET /api/alerts - the signed-in seeker's own alerts.
export const fetchAlerts = (options = {}) => apiFetch('/alerts', options)

// POST /api/alerts - create an alert.
export const createAlert = (payload) =>
  apiFetch('/alerts', { method: 'POST', body: payload })

// PATCH /api/alerts/:id - edit or pause/resume an alert.
export const updateAlert = (id, payload) =>
  apiFetch(`/alerts/${id}`, { method: 'PATCH', body: payload })

// DELETE /api/alerts/:id - delete an alert.
export const deleteAlert = (id) =>
  apiFetch(`/alerts/${id}`, { method: 'DELETE' })
