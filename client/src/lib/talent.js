import { apiFetch } from './api.js'

// GET /api/talent/me - the signed-in seeker's own talent-pool entry.
// Returns { profile } where profile is null when nothing is stored.
export const fetchMyTalentProfile = (options = {}) =>
  apiFetch('/talent/me', options)

// PATCH /api/talent/me/consent - withdraw (false) or give (true) consent.
export const updateTalentConsent = (consent) =>
  apiFetch('/talent/me/consent', { method: 'PATCH', body: { consent } })

// DELETE /api/talent/me - remove the talent profile from the database.
export const deleteTalentProfile = () =>
  apiFetch('/talent/me', { method: 'DELETE' })
