import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCreateJob, useUpdateJob } from '../hooks/useJobMutations.js'
import { useOwnedJob } from '../hooks/useMyJobs.js'
import { fieldErrors } from '../lib/auth.js'
import { NIGERIAN_STATES } from '../data/nigeria.js'
import { CATEGORY_OPTIONS, JOB_TYPE_OPTIONS } from '../store/jobFilters.js'
import Icon from './Icon.jsx'
import ScreeningQuestions from './ScreeningQuestions.jsx'
import { POOL_MAX, POOL_MIN, emptyScreening } from '../lib/screening.js'

const EMPTY_FORM = {
  title: '',
  company: '',
  location: '',
  jobType: 'full-time',
  category: '',
  salaryMin: '',
  salaryMax: '',
  salaryPeriod: 'month',
  description: '',
  requirements: [''],
  confirmGenuine: false,
}

const inputClass = (hasError) =>
  `mt-2 w-full rounded-xl border px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40 ${
    hasError ? 'border-brand-maple' : 'border-slate-200'
  }`

const asText = (value) => (value === undefined || value === null ? '' : String(value))

// Client-side checks mirror the server's so the user gets instant feedback.
function validateForm(form) {
  const errors = {}
  if (!form.title.trim()) errors.title = 'Title is required'
  if (!form.company.trim()) errors.company = 'Company is required'
  if (!form.location.trim()) errors.location = 'Location is required'
  if (!form.jobType) errors.jobType = 'Select a job type'
  if (!form.category) errors.category = 'Select a category'
  if (!form.description.trim()) errors.description = 'Description is required'
  if (!form.confirmGenuine) {
    errors.confirmGenuine = 'You must confirm this job is genuine before saving'
  }

  const min = form.salaryMin === '' ? null : Number(form.salaryMin)
  const max = form.salaryMax === '' ? null : Number(form.salaryMax)
  if (min !== null && (!Number.isFinite(min) || min < 0)) {
    errors.salaryMin = 'Enter a valid amount'
  }
  if (max !== null && (!Number.isFinite(max) || max < 0)) {
    errors.salaryMax = 'Enter a valid amount'
  }
  if (min !== null && max !== null && max < min) {
    errors.salaryMax = 'Maximum must be at least the minimum'
  }
  return errors
}

// Validates the optional screening pool. An empty pool means "no screening".
function validateScreening(screening) {
  const { questions } = screening
  if (questions.length === 0) return { errors: {}, questionErrors: [] }

  const questionErrors = questions.map((question) => {
    const error = {}
    const text = question.text.trim()
    if (text.length < 5 || text.length > 300) {
      error.text = 'Question text must be 5 to 300 characters'
    }
    if (
      question.options.some((option) => {
        const value = option.trim()
        return value.length < 1 || value.length > 150
      })
    ) {
      error.options = 'Each option must be 1 to 150 characters'
    }
    const correct = question.correctIndex
    if (!Number.isInteger(correct) || correct < 0 || correct > 3) {
      error.options = error.options || 'Mark the correct option'
    }
    const variants = question.variants.filter((variant) => variant.trim())
    if (
      variants.some((variant) => {
        const value = variant.trim()
        return value.length < 5 || value.length > 300
      })
    ) {
      error.variants = 'Each paraphrase must be 5 to 300 characters'
    }
    return error
  })

  const texts = questions.map((question) => question.text.trim().toLowerCase())
  const hasDuplicate = texts.some(
    (text, index) => text && texts.indexOf(text) !== index,
  )

  const errors = {}
  if (questions.length < POOL_MIN || questions.length > POOL_MAX) {
    errors.screening = `A screening pool needs between ${POOL_MIN} and ${POOL_MAX} questions`
  } else if (hasDuplicate) {
    errors.screening = 'Two questions cannot have the same text'
  } else if (questionErrors.some((error) => Object.keys(error).length > 0)) {
    errors.screening = 'Complete every question before saving'
  }

  const passMark = Number(screening.passMark)
  if (!Number.isFinite(passMark) || passMark < 0 || passMark > 100) {
    errors.passMark = 'Pass mark must be between 0 and 100'
  }

  const perApplicant = Number(screening.questionsPerApplicant)
  if (
    !Number.isInteger(perApplicant) ||
    perApplicant < 5 ||
    perApplicant > questions.length
  ) {
    errors.questionsPerApplicant =
      questions.length >= 5
        ? `Questions per applicant must be between 5 and ${questions.length}`
        : 'Questions per applicant must be at least 5'
  }

  return { errors, questionErrors }
}

// Turns the form into the JSON body the API expects (empty values dropped).
function buildPayload(form, screening) {
  const payload = {
    title: form.title.trim(),
    company: form.company.trim(),
    location: form.location.trim(),
    jobType: form.jobType,
    category: form.category,
    description: form.description.trim(),
    requirements: form.requirements.map((item) => item.trim()).filter(Boolean),
  }
  if (form.salaryMin !== '') payload.salaryMin = Number(form.salaryMin)
  if (form.salaryMax !== '') payload.salaryMax = Number(form.salaryMax)
  payload.salaryPeriod = form.salaryPeriod

  // The server requires this to be true before a listing can be saved.
  payload.confirmGenuine = form.confirmGenuine

  // null tells the server to remove any existing pool.
  payload.screening =
    screening.questions.length > 0
      ? {
          questions: screening.questions.map((question) => ({
            text: question.text.trim(),
            variants: question.variants
              .map((variant) => variant.trim())
              .filter(Boolean),
            options: question.options.map((option) => option.trim()),
            correctIndex: question.correctIndex,
          })),
          passMark: Number(screening.passMark),
          questionsPerApplicant: Number(screening.questionsPerApplicant),
        }
      : null

  return payload
}

// Server errors arrive as flat "screening.questions.0.text" style paths.
const normalizeServerErrors = (issues) => {
  const normalized = {}
  for (const [key, message] of Object.entries(issues)) {
    let field = key
    if (key.startsWith('requirements')) field = 'requirements'
    else if (key.startsWith('screening.questions.')) field = 'screening'
    else if (key === 'screening.questionsPerApplicant') field = 'questionsPerApplicant'
    else if (key === 'screening.passMark') field = 'passMark'
    if (!normalized[field]) normalized[field] = message
  }
  return normalized
}

// Rebuilds the editor state from a job returned by the owner endpoint.
const screeningToForm = (screening) => {
  const questions = Array.isArray(screening?.questions) ? screening.questions : []
  return {
    questions: questions.map((question) => ({
      text: question.text ?? '',
      options:
        Array.isArray(question.options) && question.options.length === 4
          ? question.options.map((option) => option ?? '')
          : ['', '', '', ''],
      correctIndex: question.correctIndex ?? 0,
      variants: Array.isArray(question.variants) ? question.variants : [],
    })),
    passMark: screening?.passMark != null ? String(screening.passMark) : '60',
    questionsPerApplicant:
      screening?.questionsPerApplicant != null
        ? String(screening.questionsPerApplicant)
        : '10',
  }
}

function Field({ label, htmlFor, error, children }) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-brand-slate"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-brand-maple">{error}</p>
      )}
    </div>
  )
}

// Shared by /dashboard/jobs/new (create) and /dashboard/jobs/:id/edit (update).
function JobForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  // The full pool (with correct answers) only comes from the owner endpoint.
  const jobQuery = useOwnedJob(isEdit ? id : null)
  const job = jobQuery.data ?? null

  const createMutation = useCreateJob()
  const updateMutation = useUpdateJob()
  const isSubmitting = createMutation.isPending || updateMutation.isPending

  const [form, setForm] = useState(EMPTY_FORM)
  const [screening, setScreening] = useState(emptyScreening)
  const [errors, setErrors] = useState({})
  const [questionErrors, setQuestionErrors] = useState([])
  const [formError, setFormError] = useState('')
  const [loadedId, setLoadedId] = useState(null)

  // Fill the form from the existing job (edit mode) once it has loaded.
  // Adjusting state during render is the recommended alternative to an effect.
  if (isEdit && job && job._id !== loadedId) {
    setLoadedId(job._id)
    setForm({
      title: job.title ?? '',
      company: job.company ?? '',
      location: job.location ?? '',
      jobType: job.jobType ?? 'full-time',
      category: job.category ?? '',
      salaryMin: asText(job.salaryMin),
      salaryMax: asText(job.salaryMax),
      salaryPeriod: job.salaryPeriod ?? 'month',
      description: job.description ?? '',
      requirements: job.requirements?.length ? job.requirements : [''],
      // Must be confirmed again on every save.
      confirmGenuine: false,
    })
    setScreening(screeningToForm(job.screening))
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleConfirmGenuine = (event) =>
    setForm((current) => ({ ...current, confirmGenuine: event.target.checked }))

  const handleRequirementChange = (index, value) => {
    setForm((current) => ({
      ...current,
      requirements: current.requirements.map((item, i) =>
        i === index ? value : item,
      ),
    }))
  }

  const addRequirement = () =>
    setForm((current) => ({
      ...current,
      requirements: [...current.requirements, ''],
    }))

  const removeRequirement = (index) =>
    setForm((current) => {
      const next = current.requirements.filter((_, i) => i !== index)
      return { ...current, requirements: next.length ? next : [''] }
    })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const screeningResult = validateScreening(screening)
    const nextErrors = { ...validateForm(form), ...screeningResult.errors }
    setErrors(nextErrors)
    setQuestionErrors(screeningResult.questionErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = buildPayload(form, screening)
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id, payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      navigate('/dashboard')
    } catch (error) {
      const normalized = normalizeServerErrors(fieldErrors(error))
      // Field-level issues sit under their inputs; the server's own message
      // (e.g. a 400) is always shown at the top of the form.
      if (Object.keys(normalized).length > 0) setErrors(normalized)
      setFormError(error?.message || 'Something went wrong. Please try again.')
    }
  }

  const header = (
    <header>
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
      >
        <Icon name="chevron-left" className="h-4 w-4" />
        Back to dashboard
      </Link>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
        {isEdit ? 'Edit job' : 'Post a new job'}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        {isEdit
          ? 'Update the details and save your changes.'
          : 'Fill in the details below to publish your listing.'}
      </p>
    </header>
  )

  // Edit mode: wait for the job before rendering the form.
  if (isEdit && jobQuery.isPending) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-4 w-32 rounded bg-slate-200" />
          <div className="h-8 w-56 rounded bg-slate-200" />
          <div className="h-96 rounded-3xl bg-slate-100" />
        </div>
      </div>
    )
  }

  const notFound = isEdit && !jobQuery.isError && !job

  if (isEdit && (jobQuery.isError || notFound)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <Icon name="alert-circle" className="mx-auto h-8 w-8 text-brand-maple" />
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-slate">
          {notFound ? 'Job not found' : 'We couldn’t load this job'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {notFound
            ? 'This listing may have been removed, or it isn’t one of your jobs.'
            : jobQuery.error?.message}
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
        >
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      {header}

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          {formError && (
            <p className="rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
              {formError}
            </p>
          )}

          <Field label="Job title" htmlFor="title" error={errors.title}>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Senior Frontend Developer"
              className={inputClass(errors.title)}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Company" htmlFor="company" error={errors.company}>
              <input
                id="company"
                name="company"
                type="text"
                value={form.company}
                onChange={handleChange}
                placeholder="e.g. Kennedia Consulting"
                className={inputClass(errors.company)}
              />
            </Field>

            <Field label="Location" htmlFor="location" error={errors.location}>
              <input
                id="location"
                name="location"
                type="text"
                value={form.location}
                onChange={handleChange}
                placeholder="City or state"
                list="job-location-options"
                className={inputClass(errors.location)}
              />
              <datalist id="job-location-options">
                {NIGERIAN_STATES.map((state) => (
                  <option key={state} value={state} />
                ))}
              </datalist>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Job type" htmlFor="jobType" error={errors.jobType}>
              <select
                id="jobType"
                name="jobType"
                value={form.jobType}
                onChange={handleChange}
                className={inputClass(errors.jobType)}
              >
                {JOB_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Category" htmlFor="category" error={errors.category}>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass(errors.category)}
              >
                <option value="">Select a category</option>
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Minimum salary (NGN)"
              htmlFor="salaryMin"
              error={errors.salaryMin}
            >
              <input
                id="salaryMin"
                name="salaryMin"
                type="number"
                min="0"
                value={form.salaryMin}
                onChange={handleChange}
                placeholder="e.g. 250000"
                className={inputClass(errors.salaryMin)}
              />
            </Field>

            <Field
              label="Maximum salary (NGN)"
              htmlFor="salaryMax"
              error={errors.salaryMax}
            >
              <input
                id="salaryMax"
                name="salaryMax"
                type="number"
                min="0"
                value={form.salaryMax}
                onChange={handleChange}
                placeholder="e.g. 400000"
                className={inputClass(errors.salaryMax)}
              />
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Salary period"
              htmlFor="salaryPeriod"
              error={errors.salaryPeriod}
            >
              <select
                id="salaryPeriod"
                name="salaryPeriod"
                value={form.salaryPeriod}
                onChange={handleChange}
                className={inputClass(errors.salaryPeriod)}
              >
                <option value="month">Per month</option>
                <option value="year">Per year</option>
              </select>
            </Field>
          </div>

          <Field
            label="Description"
            htmlFor="description"
            error={errors.description}
          >
            <textarea
              id="description"
              name="description"
              rows={6}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the role, the team and what a typical day looks like."
              className={`${inputClass(errors.description)} resize-y`}
            />
          </Field>

          <div>
            <span className="block text-sm font-semibold text-brand-slate">
              Requirements
            </span>
            <div className="mt-2 space-y-2">
              {form.requirements.map((requirement, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Requirement ${index + 1}`}
                    value={requirement}
                    onChange={(event) =>
                      handleRequirementChange(index, event.target.value)
                    }
                    placeholder="e.g. 3+ years with React"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
                  />
                  <button
                    type="button"
                    onClick={() => removeRequirement(index)}
                    aria-label={`Remove requirement ${index + 1}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition-colors hover:border-brand-maple/30 hover:bg-brand-maple/10 hover:text-brand-maple lg:h-10 lg:w-10"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
            {errors.requirements && (
              <p className="mt-1.5 text-xs font-medium text-brand-maple">
                {errors.requirements}
              </p>
            )}
            <button
              type="button"
              onClick={addRequirement}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add requirement
            </button>
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <input
              type="checkbox"
              checked={form.confirmGenuine}
              onChange={handleConfirmGenuine}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-emerald"
            />
            <span className="text-sm text-slate-600">
              I confirm this job is genuine and that I will not charge
              applicants any fee.
            </span>
          </label>
          {errors.confirmGenuine && (
            <p className="mt-1.5 text-xs font-medium text-brand-maple">
              {errors.confirmGenuine}
            </p>
          )}
        </div>

        <ScreeningQuestions
          value={screening}
          onChange={setScreening}
          errors={errors}
          questionErrors={questionErrors}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            to="/dashboard"
            className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-center text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-full btn-primary px-6 py-2.5 text-sm font-semibold"
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {isSubmitting
              ? isEdit
                ? 'Saving…'
                : 'Publishing…'
              : isEdit
                ? 'Save changes'
                : 'Publish job'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default JobForm
