import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { routeTitle } from '../data/routes.js'
import { fieldErrors } from '../lib/auth.js'
import { sendContactMessage } from '../lib/contact.js'

// Mirrors the server-side rules so mistakes are caught before the request is
// sent. The server validates the same fields again.
const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be between 2 and 80 characters')
    .max(80, 'Name must be between 2 and 80 characters'),
  email: z.string().trim().email('Enter a valid email address'),
  subject: z
    .string()
    .trim()
    .min(2, 'Subject must be between 2 and 120 characters')
    .max(120, 'Subject must be between 2 and 120 characters'),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be between 10 and 2000 characters')
    .max(2000, 'Message must be between 10 and 2000 characters'),
})

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  // Honeypot: hidden from real users, so any value means a bot filled it in.
  website: '',
}

const CONTACT_DETAILS = [
  {
    icon: 'mail',
    label: 'Email',
    value: 'info@kennediajobs.com',
    href: 'mailto:info@kennediajobs.com',
  },
  {
    icon: 'phone',
    label: 'Phone',
    value: '(+234) 816 903 1333',
    href: 'tel:+2348169031333',
  },
  { icon: 'map-pin', label: 'Office', value: 'Lekki Phase 1, Lagos' },
]

const inputClass = (hasError) =>
  `mt-2 w-full rounded-xl border px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40 ${
    hasError ? 'border-brand-maple' : 'border-slate-200'
  }`

// Turns zod issues into { [field]: message }, keeping the first issue per field.
const validateForm = (values) => {
  const result = contactSchema.safeParse(values)
  if (result.success) return {}
  return result.error.issues.reduce((acc, issue) => {
    const field = issue.path[0]
    if (field && !acc[field]) acc[field] = issue.message
    return acc
  }, {})
}

function Contact() {
  usePageTitle(routeTitle('/contact'))

  // The subject and message can be prefilled from the URL (for example the
  // "Report this job" link on a listing).
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState(() => ({
    ...INITIAL_FORM,
    subject: searchParams.get('subject') ?? '',
    message: searchParams.get('message') ?? '',
  }))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    setSubmitted(false)

    const issues = validateForm(form)
    if (Object.keys(issues).length > 0) {
      setErrors(issues)
      return
    }
    setErrors({})
    setIsSubmitting(true)
    try {
      await sendContactMessage(form)
      setForm(INITIAL_FORM)
      setSubmitted(true)
    } catch (error) {
      const serverIssues = fieldErrors(error)
      if (Object.keys(serverIssues).length > 0) {
        setErrors(serverIssues)
      } else {
        setFormError(error?.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <Reveal>
        <PageHeader
          title="Contact us"
          description="Questions about a role, your account or posting a job? Send us a message and we will get back to you."
        />
      </Reveal>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left: the form */}
          <Reveal>
            <h2 className="text-xl font-bold tracking-tight text-brand-slate">
              Send us a message
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Fill in the form and we will reply as soon as we can.
            </p>

            {submitted && (
              <p
                role="status"
                className="mt-6 rounded-xl bg-brand-emerald/10 px-4 py-3 text-sm font-medium text-brand-emerald"
              >
                Thanks - your message has been sent.
              </p>
            )}

            {formError && (
              <p className="mt-6 rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
                {formError}
              </p>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-semibold text-brand-slate"
                >
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className={inputClass(errors.name)}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs font-medium text-brand-maple">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-brand-slate"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={inputClass(errors.email)}
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs font-medium text-brand-maple">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="block text-sm font-semibold text-brand-slate"
                >
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  className={inputClass(errors.subject)}
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs font-medium text-brand-maple">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-semibold text-brand-slate"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell us a little more…"
                  className={inputClass(errors.message)}
                />
                <div className="mt-1.5 flex items-center justify-between gap-4">
                  {errors.message ? (
                    <p className="text-xs font-medium text-brand-maple">
                      {errors.message}
                    </p>
                  ) : (
                    <span />
                  )}
                  <span className="text-xs text-slate-400">
                    {form.message.length}/2000
                  </span>
                </div>
              </div>

              {/* Honeypot: hidden from people, so bots fill it and we drop the
                  message. Hidden with sr-only + aria-hidden + tabIndex so it
                  stays invisible and out of the keyboard tab order. */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-full btn-primary px-6 py-3 text-sm font-semibold"
              >
                {isSubmitting && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {isSubmitting ? 'Sending…' : 'Send message'}
              </button>
            </form>
          </Reveal>

          {/* Right: contact details and map */}
          <Reveal delay={100} className="space-y-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-8">
              <h2 className="text-xl font-bold tracking-tight text-brand-slate">
                Contact details
              </h2>
              <ul className="mt-6 space-y-5">
                {CONTACT_DETAILS.map((detail) => (
                  <li key={detail.label} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-mint text-brand-emerald">
                      <Icon name={detail.icon} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {detail.label}
                      </p>
                      {detail.href ? (
                        <a
                          href={detail.href}
                          className="text-sm font-semibold text-brand-slate transition-colors hover:text-brand-emerald"
                        >
                          {detail.value}
                        </a>
                      ) : (
                        <p className="text-sm font-semibold text-brand-slate">
                          {detail.value}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-200">
              <iframe
                title="Map showing Lekki Phase 1, Lagos"
                src="https://www.google.com/maps?q=Lekki+Phase+1,+Lagos&output=embed"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  )
}

export default Contact
