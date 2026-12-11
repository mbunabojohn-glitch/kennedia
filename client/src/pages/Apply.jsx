import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import ScamWarning from '../components/ScamWarning.jsx'
import {
  useStartApplication,
  useSubmitApplication,
} from '../hooks/useApplicationMutations.js'
import { useJob } from '../hooks/useJobs.js'
import { useUpdateProfileName } from '../hooks/useMe.js'
import { useAuthStore } from '../store/authStore.js'

const TIMER_TICK_MS = 1000

const MAX_CV_BYTES = 5 * 1024 * 1024
const CV_EXTENSIONS = ['.pdf', '.docx']

// mm:ss for the countdown.
function formatCountdown(totalSeconds) {
  const safe = Math.max(totalSeconds, 0)
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

// Optional CV picker. Type and size are checked in the browser first so the
// seeker gets an immediate, clear message before anything is uploaded.
function CvUploadField({ file, error, inputRef, onChange, onClear, disabled }) {
  return (
    <div className="mt-6">
      <label htmlFor="cv" className="block text-sm font-semibold text-brand-slate">
        Attach your CV (optional)
      </label>
      <p className="mt-1 text-xs text-slate-500">
        PDF or DOCX, up to 5MB. We read it to suggest a skills match - the
        employer always makes the final decision.
      </p>
      <input
        id="cv"
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={onChange}
        disabled={disabled}
        className="mt-3 block w-full cursor-pointer rounded-2xl border border-slate-200 text-sm text-slate-500 outline-none transition-colors file:mr-4 file:cursor-pointer file:rounded-l-2xl file:border-0 file:bg-brand-mint file:px-4 file:py-3 file:text-sm file:font-semibold file:text-brand-emerald hover:border-brand-emerald/40 disabled:cursor-not-allowed disabled:opacity-60"
      />
      {file && (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-brand-mint px-3 py-2">
          <span className="truncate text-sm font-semibold text-brand-emerald">
            {file.name}
          </span>
          <button
            type="button"
            onClick={onClear}
            className="shrink-0 text-xs font-semibold text-brand-emerald underline-offset-2 hover:underline"
          >
            Remove
          </button>
        </div>
      )}
      {error && <p className="mt-2 text-sm font-medium text-brand-maple">{error}</p>}
    </div>
  )
}

function ProgressBar({ value, max }) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        className="h-full rounded-full bg-brand-emerald transition-all duration-200"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

// Opt-in consent for the talent pool. Unchecked by default: an applicant only
// joins the pool if they tick it, and can withdraw any time from /my-profile.
function PoolConsentField({ checked, onChange, disabled }) {
  return (
    <label className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-emerald"
      />
      <span className="text-sm text-slate-600">
        I agree that Kennedia Jobs may keep my CV and profile in its talent pool
        for future opportunities.
      </span>
    </label>
  )
}

// Shown when the account's name still looks like the one generated from the
// email. Saving a name here updates the profile, so employers see a real one.
function ConfirmNameField({ value, error, onChange, disabled }) {
  return (
    <div className="mt-6">
      <label
        htmlFor="confirm-name"
        className="block text-sm font-semibold text-brand-slate"
      >
        Confirm your full name
      </label>
      <p className="mt-1 text-xs text-slate-500">
        We show your name to employers and it currently comes from your email -
        please enter your real full name.
      </p>
      <input
        id="confirm-name"
        name="confirm-name"
        type="text"
        autoComplete="name"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Jane Doe"
        disabled={disabled}
        className={`mt-3 w-full rounded-2xl border px-4 py-3 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40 disabled:cursor-not-allowed disabled:opacity-60 ${
          error ? 'border-brand-maple' : 'border-slate-200'
        }`}
      />
      {error && (
        <p className="mt-2 text-sm font-medium text-brand-maple">{error}</p>
      )}
    </div>
  )
}

function Apply() {
  const { jobId } = useParams()
  const { data: job, isPending, isError, error, refetch } = useJob(jobId)
  const user = useAuthStore((state) => state.user)

  const startMutation = useStartApplication()
  const submitMutation = useSubmitApplication()
  const nameMutation = useUpdateProfileName()

  // intro -> quiz -> review -> done (a job without screening skips to done).
  const [step, setStep] = useState('intro')
  const [attempt, setAttempt] = useState(null)
  const [answers, setAnswers] = useState([])
  const [index, setIndex] = useState(0)
  const [coverNote, setCoverNote] = useState('')
  const [cvFile, setCvFile] = useState(null)
  const [cvError, setCvError] = useState('')
  const [consentToPool, setConsentToPool] = useState(false)
  const [confirmName, setConfirmName] = useState('')
  const [nameError, setNameError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [formError, setFormError] = useState('')
  const cvInputRef = useRef(null)

  // True while the account is still using the name generated from the email,
  // in which case we ask the applicant to confirm a proper full name.
  const nameNeedsConfirming = user?.nameAutoGenerated === true

  // The countdown is driven by the server's expiresAt, so a refresh cannot
  // buy extra time.
  useEffect(() => {
    if (!attempt?.expiresAt) return undefined
    const deadline = new Date(attempt.expiresAt).getTime()
    const tick = () =>
      setSecondsLeft(Math.max(Math.round((deadline - Date.now()) / 1000), 0))
    tick()
    const timer = setInterval(tick, TIMER_TICK_MS)
    return () => clearInterval(timer)
  }, [attempt])

  const hasScreening = Boolean(job?.screening?.hasScreening)
  const expired = Boolean(attempt) && secondsLeft <= 0
  const inQuiz = step === 'quiz' || step === 'review'

  const handleStart = () => {
    setFormError('')
    startMutation.mutate(jobId, {
      onSuccess: (data) => {
        if (data?.screening === false) return
        setAttempt(data)
        setAnswers(Array(data.questions.length).fill(null))
        setIndex(0)
        setStep('quiz')
      },
      onError: (err) =>
        setFormError(err?.message || 'Could not start the screening.'),
    })
  }

  const selectAnswer = (position) =>
    setAnswers((current) => {
      const next = [...current]
      next[index] = position
      return next
    })

  // Validate the CV in the browser: PDF or DOCX only, 5MB max. The input is
  // cleared so re-picking the same file still fires a change.
  const handleCvChange = (event) => {
    const file = event.target.files?.[0] ?? null
    event.target.value = ''
    setCvError('')

    if (!file) {
      setCvFile(null)
      return
    }
    const name = file.name.toLowerCase()
    if (!CV_EXTENSIONS.some((extension) => name.endsWith(extension))) {
      setCvFile(null)
      setCvError('Please attach a PDF or DOCX file.')
      return
    }
    if (file.size > MAX_CV_BYTES) {
      setCvFile(null)
      setCvError('Your CV must be 5MB or smaller.')
      return
    }
    setCvFile(file)
  }

  const clearCv = () => {
    setCvFile(null)
    setCvError('')
  }

  const answered = answers[index] !== null && answers[index] !== undefined
  const isLast = index === answers.length - 1

  const handleSubmit = async () => {
    setFormError('')
    if (cvError) {
      setFormError('Please fix the CV file before submitting.')
      return
    }

    // When the name still looks auto-generated, save the confirmed one to the
    // profile first so employers see a proper name on this application.
    const confirmed = confirmName.trim()
    if (nameNeedsConfirming && confirmed) {
      if (confirmed.length < 2 || confirmed.length > 80) {
        setNameError('Name must be between 2 and 80 characters')
        return
      }
      setNameError('')
      try {
        await nameMutation.mutateAsync(confirmed)
      } catch (err) {
        setNameError(
          err?.message || 'Could not save your name. Please try again.',
        )
        return
      }
    }

    submitMutation.mutate(
      {
        jobId,
        attemptId: attempt?.attemptId,
        answers,
        coverNote,
        cvFile,
        consentToPool,
      },
      {
        // The response carries no score: the applicant is only told that the
        // application was received. Scores belong to the employer.
        onSuccess: () => setStep('done'),
        onError: (err) =>
          setFormError(err?.message || 'Could not submit your application.'),
      },
    )
  }

  const restart = () => {
    setAttempt(null)
    setAnswers([])
    setIndex(0)
    setSecondsLeft(0)
    setFormError('')
    setCvFile(null)
    setCvError('')
    setConsentToPool(false)
    setStep('intro')
  }

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl animate-pulse px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-4 w-28 rounded bg-slate-200" />
        <div className="mt-6 h-64 rounded-3xl border border-slate-200 bg-white" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <Icon name="alert-circle" className="mx-auto h-8 w-8 text-brand-maple" />
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-slate">
          We couldn’t load this job
        </h1>
        <p className="mt-2 text-sm text-slate-500">{error?.message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90"
          >
            Try again
          </button>
          <Link
            to="/jobs"
            className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
          >
            Back to all jobs
          </Link>
        </div>
      </div>
    )
  }

  if (step === 'done') {
    // The applicant is never shown a score or a pass/fail outcome - the server
    // does not send one. Screening results belong to the employer.
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-mint text-brand-emerald">
            <Icon name="check" className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-brand-slate">
            Application received
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Your application and cover note have been sent to {job.company}. The
            employer reviews every application and makes the final decision.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/my-applications"
              className="rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90"
            >
              View my applications
            </Link>
            <Link
              to={`/jobs/${job._id}`}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
            >
              Back to job
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (inQuiz && expired) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <Icon name="clock" className="mx-auto h-8 w-8 text-brand-maple" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-slate">
            Time’s up
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Your screening session expired before it was submitted. You can
            start a fresh attempt - the questions will be re-drawn.
          </p>
          <button
            type="button"
            onClick={restart}
            className="mt-6 rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90"
          >
            Start a new attempt
          </button>
        </div>
      </div>
    )
  }

  const question = inQuiz ? attempt.questions[index] : null

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={`/jobs/${job._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
      >
        <Icon name="chevron-left" className="h-4 w-4" />
        Back to job
      </Link>

      <header className="mt-6">
        <p className="text-sm font-bold uppercase tracking-wide text-brand-emerald">
          Apply
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-slate">
          {job.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{job.company}</p>
      </header>

      <ScamWarning job={job} className="mt-6" />

      <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">
        Your CV may be reviewed with automated tools to help employers
        shortlist. A person makes the final decision.
      </p>

      {formError && (
        <p className="mt-6 rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
          {formError}
        </p>
      )}

      {step === 'intro' && (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          {hasScreening ? (
            <>
              <h2 className="text-lg font-bold tracking-tight text-brand-slate">
                Screening assessment
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                This role includes a short multiple-choice screening of{' '}
                {job.screening.questionsPerApplicant} questions. You have 30
                minutes once you start, and you can move back and forth between
                questions before submitting.
              </p>
              <button
                type="button"
                onClick={handleStart}
                disabled={startMutation.isPending}
                className="mt-6 rounded-full btn-primary px-6 py-3 text-sm font-semibold"
              >
                {startMutation.isPending ? 'Starting…' : 'Start screening'}
              </button>
            </>
          ) : (
            <>
              <h2 className="text-lg font-bold tracking-tight text-brand-slate">
                Your cover note
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Tell {job.company} why you’re a great fit for this role.
              </p>
              <textarea
                value={coverNote}
                onChange={(event) => setCoverNote(event.target.value)}
                rows={7}
                maxLength={1000}
                placeholder="A short note to introduce yourself…"
                className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {coverNote.length}/1000
              </p>
              <CvUploadField
                file={cvFile}
                error={cvError}
                inputRef={cvInputRef}
                onChange={handleCvChange}
                onClear={clearCv}
                disabled={submitMutation.isPending}
              />
              <PoolConsentField
                checked={consentToPool}
                onChange={setConsentToPool}
                disabled={submitMutation.isPending}
              />
              {nameNeedsConfirming && (
                <ConfirmNameField
                  value={confirmName}
                  error={nameError}
                  onChange={setConfirmName}
                  disabled={submitMutation.isPending}
                />
              )}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitMutation.isPending}
                className="mt-4 rounded-full btn-primary px-6 py-3 text-sm font-semibold"
              >
                {submitMutation.isPending ? 'Submitting…' : 'Submit application'}
              </button>
            </>
          )}
        </div>
      )}

      {step === 'quiz' && (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-semibold text-slate-500">
              Question {index + 1} of {answers.length}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-mint px-3 py-1 text-sm font-semibold text-brand-emerald">
              <Icon name="clock" className="h-4 w-4" />
              {formatCountdown(secondsLeft)}
            </span>
          </div>

          <div className="mt-4">
            <ProgressBar value={index + 1} max={answers.length} />
          </div>

          <h2 className="mt-6 text-lg font-bold leading-snug text-brand-slate">
            {question.text}
          </h2>

          <div className="mt-5 space-y-2">
            {question.options.map((option, position) => {
              const selected = answers[index] === position
              return (
                <button
                  key={position}
                  type="button"
                  onClick={() => selectAnswer(position)}
                  aria-pressed={selected}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                    selected
                      ? 'border-brand-emerald bg-brand-mint text-brand-emerald'
                      : 'border-slate-200 text-slate-600 hover:border-brand-emerald/30 hover:bg-brand-mint'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                      selected
                        ? 'border-brand-emerald bg-brand-emerald text-white'
                        : 'border-slate-300 text-slate-500'
                    }`}
                  >
                    {String.fromCharCode(65 + position)}
                  </span>
                  {option}
                </button>
              )
            })}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIndex(index - 1)}
              disabled={index === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
            >
              <Icon name="chevron-left" className="h-4 w-4" />
              Previous
            </button>
            <button
              type="button"
              onClick={() => (isLast ? setStep('review') : setIndex(index + 1))}
              disabled={!answered}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLast ? 'Review & submit' : 'Next'}
              {!isLast && <Icon name="chevron-right" className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}

      {step === 'review' && (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold tracking-tight text-brand-slate">
            Confirm and submit
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            You’ve answered all {answers.length} questions. Add an optional
            cover note and CV, then submit - you can still go back to change an
            answer before submitting.
          </p>

          <label
            htmlFor="cover-note"
            className="mt-6 block text-sm font-semibold text-brand-slate"
          >
            Cover note (optional)
          </label>
          <textarea
            id="cover-note"
            value={coverNote}
            onChange={(event) => setCoverNote(event.target.value)}
            rows={5}
            maxLength={1000}
            placeholder="A short note to introduce yourself…"
            className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
          />
          <p className="mt-1 text-right text-xs text-slate-400">
            {coverNote.length}/1000
          </p>

          <CvUploadField
            file={cvFile}
            error={cvError}
            inputRef={cvInputRef}
            onChange={handleCvChange}
            onClear={clearCv}
            disabled={submitMutation.isPending}
          />

          <PoolConsentField
            checked={consentToPool}
            onChange={setConsentToPool}
            disabled={submitMutation.isPending}
          />

          {nameNeedsConfirming && (
            <ConfirmNameField
              value={confirmName}
              error={nameError}
              onChange={setConfirmName}
              disabled={submitMutation.isPending}
            />
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('quiz')}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
            >
              <Icon name="chevron-left" className="h-4 w-4" />
              Back to questions
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitMutation.isPending}
              className="rounded-full btn-primary px-6 py-2.5 text-sm font-semibold"
            >
              {submitMutation.isPending ? 'Submitting…' : 'Submit application'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Apply
