import { apiFetch } from './api.js'

// POST /api/contact - stores a message from the public contact form.
// `website` is the hidden honeypot field and should stay empty for real users.
export const sendContactMessage = (payload) =>
  apiFetch('/contact', { method: 'POST', body: payload })
