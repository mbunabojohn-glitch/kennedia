import { useMemo, useState } from 'react'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { helpGroups } from '../data/helpCenter.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { routeTitle } from '../data/routes.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Chevron({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5.5 7.5 10 12l4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HelpCenter() {
  usePageTitle(routeTitle('/help-center'))

  const [query, setQuery] = useState('')
  const [openQuestion, setOpenQuestion] = useState(null)

  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const term = query.trim().toLowerCase()
  const groups = useMemo(() => {
    if (!term) return helpGroups
    return helpGroups
      .map((group) => ({
        ...group,
        questions: group.questions.filter(
          (item) =>
            item.question.toLowerCase().includes(term) ||
            item.answer.toLowerCase().includes(term),
        ),
      }))
      .filter((group) => group.questions.length > 0)
  }, [term])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!form.name.trim()) {
      nextErrors.name = 'Please enter your name.'
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!form.message.trim()) {
      nextErrors.message = 'Please tell us how we can help.'
    } else if (form.message.trim().length < 10) {
      nextErrors.message = 'Please add a little more detail (at least 10 characters).'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(false)
      return
    }

    // No email is sent yet — we simply confirm the message was received.
    setSubmitted(true)
    setForm({ name: '', email: '', message: '' })
  }

  return (
    <>
      <PageHeader
        title="Help center"
        description="Answers to the questions we hear most, plus a way to reach us if your question is not here."
      >
        <div className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 shadow-sm shadow-slate-900/5">
          <Icon name="search" className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="search"
            aria-label="Search help questions"
            placeholder="Search help questions"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full bg-transparent py-3.5 text-sm text-brand-slate outline-none placeholder:text-slate-400"
          />
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-12">
          {/* FAQ list */}
          <div>
            {groups.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <p className="text-sm font-semibold text-brand-slate">
                  No questions match “{query.trim()}”.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try a different word, or send us a message instead.
                </p>
              </div>
            )}

            {groups.map((group) => (
              <div key={group.audience} className="mb-10 last:mb-0">
                <h2 className="text-lg font-bold tracking-tight text-brand-slate">
                  {group.audience}
                </h2>
                <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  {group.questions.map((item) => {
                    const isOpen = openQuestion === item.question
                    const panelId = `help-panel-${item.question
                      .replace(/\W+/g, '-')
                      .toLowerCase()}`
                    const buttonId = `${panelId}-button`

                    return (
                      <div key={item.question}>
                        <h3>
                          <button
                            type="button"
                            id={buttonId}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() =>
                              setOpenQuestion(isOpen ? null : item.question)
                            }
                            className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-brand-mint focus-visible:bg-brand-mint"
                          >
                            <span className="text-base font-semibold text-brand-slate">
                              {item.question}
                            </span>
                            <Chevron
                              className={`mt-0.5 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        </h3>
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          hidden={!isOpen}
                        >
                          <p className="px-5 pb-5 text-sm text-slate-600">
                            {item.answer}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Contact form */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold tracking-tight text-brand-slate">
                Contact support
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Could not find your answer? Send us a message and we will get
                back to you.
              </p>

              {submitted && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-100 bg-brand-mint p-4"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white">
                    <Icon name="check" className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-sm font-medium text-brand-slate">
                    Thanks — your message has been received. We usually reply
                    within one working day.
                  </p>
                </div>
              )}

              <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-sm text-brand-maple">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
                    placeholder="you@example.com"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-sm text-brand-maple">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
                    placeholder="How can we help?"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-sm text-brand-maple">
                      {errors.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full btn-primary px-6 py-3 text-sm font-semibold"
                >
                  Send message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}

export default HelpCenter
