import { apiFetch } from './api.js'

// POST /api/auth/login - sets the httpOnly "token" cookie on success.
export const loginUser = (credentials) =>
  apiFetch('/auth/login', { method: 'POST', body: credentials })

// POST /api/auth/signup - creates the account and sets the token cookie.
export const signupUser = (payload) =>
  apiFetch('/auth/signup', { method: 'POST', body: payload })

// POST /api/auth/logout - clears the token cookie.
export const logoutUser = () => apiFetch('/auth/logout', { method: 'POST' })

// POST /api/auth/google - body is { credential } or { credential, role }.
export const googleLogin = (payload) =>
  apiFetch('/auth/google', { method: 'POST', body: payload })

// True when a Google client ID is configured at build time. Pages use this to
// render the Google button and its "or" divider only when sign-in is enabled.
export const googleSignInEnabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID)

// GET /api/auth/me - resolves to { user } for the current session.
export const fetchMe = (options = {}) => apiFetch('/auth/me', options)

// PATCH /api/auth/me - saves the signed-in user's display name.
export const updateProfile = (payload) =>
  apiFetch('/auth/me', { method: 'PATCH', body: payload })

// Where to send someone right after they sign in.
export const homePathForRole = (role) =>
  role === 'employer' ? '/dashboard' : '/jobs'

// Server validation errors arrive as { errors: [{ field, message }] }.
// Flattens them into { [field]: message } so they can sit under each input.
export function fieldErrors(error) {
  const errors = error?.data?.errors
  if (!Array.isArray(errors)) return {}
  return errors.reduce((acc, issue) => {
    if (issue?.field && !acc[issue.field]) acc[issue.field] = issue.message
    return acc
  }, {})
}
