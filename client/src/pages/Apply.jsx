import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import {
  useStartApplication,
  useSubmitApplication,
} from '../hooks/useApplicationMutations.js'
import { useJob } from '../hooks/useJobs.js'

const TIMER_TICK_MS = 1000

// mm:ss for the countdown.
function formatCountdown(totalSeconds) {
  const safe = Math.max(totalSeconds, 0)
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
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

function Apply() {
  const { jobId } = useParams()
  const { data: job, isPending, isError, error, refetch } = useJob(jobId)

  const startMutation = useStartApplication()
  const submitMutation = useSubmitApplication()

  // intro -> quiz -> review -> done (a job without screening skips to done).
  const [step, setStep] = useState('intro')
  const [attempt, setAttempt] = useState(null)
  const [answers, setAnswers] = useState([])
  const [index, setIndex] = useState(0)
  const [coverNote, setCoverNote] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [result, setResult] = useState(null)
  const [formError, setFormError] = useState('')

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

  const answered = answers[index] !== null && answers[index] !== undefined
  const isLast = index === answers.length - 1

  const handleSubmit = () => {
    setFormError('')
    submitMutation.mutate(
      {
        jobId,
        attemptId: attempt?.attemptId,
        answers,
        coverNote,
      },
      {
        onSuccess: (data) => {
          setResult(data)
          setStep('done')
        },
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
    setResult(null)
    setFormError('')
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
    const passed = result?.passed
    const hasScore = typeof result?.score === 'number'

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-mint text-brand-emerald">
            <Icon name="check" className="h-7 w-7" />
          </span>
          {hasScore ? (
            <>
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-brand-slate">
                You scored {result.score}%
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {passed
                  ? 'Well done - you passed the screening for this role.'
                  : 'Thanks for applying. Your score didn’t reach the pass mark this time.'}
              </p>
              <span
                className={`mt-4 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                  passed
                    ? 'bg-brand-mint text-brand-emerald'
                    : 'bg-brand-maple/10 text-brand-maple'
                }`}
              >
                {passed ? 'Passed' : 'Not passed yet'}
              </span>
            </>
          ) : (
            <>
              <h1 className="mt-5 text-2xl font-bold tracking-tight text-brand-slate">
                Application submitted
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Your application and cover note have been sent to {job.company}.
              </p>
            </>
          )}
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
                className="mt-6 rounded-full bg-brand-maple px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90 disabled:cursor-not-allowed disabled:opacity-60"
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
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitMutation.isPending}
                className="mt-4 rounded-full bg-brand-maple px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90 disabled:cursor-not-allowed disabled:opacity-60"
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
            cover note, then submit - you can still go back to change an answer
            before submitting.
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
              className="rounded-full bg-brand-maple px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90 disabled:cursor-not-allowed disabled:opacity-60"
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
