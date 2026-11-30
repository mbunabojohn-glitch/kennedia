import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import SaveJobButton from '../components/SaveJobButton.jsx'
import { useMyApplications } from '../hooks/useApplications.js'
import { useJob } from '../hooks/useJobs.js'
import {
  formatJobType,
  formatRelativeTime,
  formatSalary,
} from '../lib/format.js'
import { useAuthStore } from '../store/authStore.js'

function DetailRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-mint text-brand-emerald">
        <Icon name={icon} className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </span>
        <span className="block text-sm font-semibold text-brand-slate">
          {value}
        </span>
      </span>
    </div>
  )
}

function JobDetails() {
  const { id } = useParams()
  const user = useAuthStore((state) => state.user)
  const isSeeker = user?.role === 'seeker'
  const { data: job, isPending, isError, error, refetch } = useJob(id)
  // Only fetched for seekers - it is how the page knows if this job was
  // already applied to, and what the applicant scored.
  const { data: myApplications, isPending: applicationsPending } =
    useMyApplications({ enabled: isSeeker })

  if (isPending) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-4 w-32 rounded bg-slate-200" />
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="h-7 w-2/3 rounded bg-slate-200" />
          <div className="mt-3 h-4 w-1/3 rounded bg-slate-100" />
          <div className="mt-8 space-y-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-4 w-full rounded bg-slate-100" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (isError) {
    const notFound = error?.status === 404

    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <Icon name="alert-circle" className="mx-auto h-8 w-8 text-brand-maple" />
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-slate">
          {notFound ? 'Job not found' : 'We couldn’t load this job'}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {notFound
            ? 'This listing may have been removed or the link is incorrect.'
            : error?.message}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!notFound && (
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-full bg-brand-emerald px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90"
            >
              Try again
            </button>
          )}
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

  const requirements = job.requirements ?? []
  const myApplication = isSeeker
    ? (myApplications?.applications ?? []).find(
        (application) => application.job?._id === job._id,
      )
    : null

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
      >
        <Icon name="chevron-left" className="h-4 w-4" />
        Back to all jobs
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_18rem]">
        <main className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-emerald/10 text-xl font-bold text-brand-emerald">
              {job.company?.charAt(0)}
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
                {job.title}
              </h1>
              <p className="mt-1 text-base text-slate-500">{job.company}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="map-pin" className="h-4 w-4 text-slate-400" />
              {job.location}
            </span>
            <span className="inline-flex items-center rounded-full bg-brand-mint px-2.5 py-0.5 text-xs font-semibold text-brand-emerald">
              {formatJobType(job.jobType)}
            </span>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {job.category}
            </span>
            <span className="text-xs text-slate-400">
              Posted {formatRelativeTime(job.createdAt)}
            </span>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-8">
            <h2 className="text-lg font-bold tracking-tight text-brand-slate">
              Job description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {job.description}
            </p>
          </div>

          {requirements.length > 0 && (
            <div className="mt-8 border-t border-slate-100 pt-8">
              <h2 className="text-lg font-bold tracking-tight text-brand-slate">
                Requirements
              </h2>
              <ul className="mt-4 space-y-3">
                {requirements.map((requirement) => (
                  <li
                    key={requirement}
                    className="flex items-start gap-3 text-sm text-slate-600"
                  >
                    <Icon
                      name="check"
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-emerald"
                    />
                    <span>{requirement}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </main>

        <aside className="space-y-4">
          <SaveJobButton jobId={job._id} variant="full" />

          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-sm font-bold uppercase tracking-wide text-brand-slate">
              Job overview
            </h2>
            <div className="mt-5 space-y-4">
              <DetailRow
                icon="wallet"
                label="Salary"
                value={formatSalary(job.salaryMin, job.salaryMax)}
              />
              <DetailRow
                icon="briefcase"
                label="Job type"
                value={formatJobType(job.jobType)}
              />
              <DetailRow icon="cpu" label="Category" value={job.category} />
              <DetailRow
                icon="map-pin"
                label="Location"
                value={job.location}
              />
              <DetailRow
                icon="clock"
                label="Posted"
                value={formatRelativeTime(job.createdAt)}
              />
            </div>
          </div>

          <div className="rounded-3xl bg-brand-emerald p-6 text-center">
            {!user && (
              <>
                <p className="text-sm text-white/80">
                  Sign in to apply for this role.
                </p>
                <Link
                  to="/login"
                  className="mt-4 inline-flex w-full justify-center rounded-full bg-brand-maple px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90"
                >
                  Log in to apply
                </Link>
              </>
            )}

            {user?.role === 'employer' && (
              <>
                <p className="text-sm text-white/80">
                  You’re signed in as an employer.
                </p>
                <button
                  type="button"
                  disabled
                  className="mt-4 w-full cursor-not-allowed rounded-full bg-white/20 px-6 py-3 text-sm font-semibold text-white/70"
                >
                  Apply now
                </button>
                <p className="mt-3 text-xs text-white/60">
                  Employers can’t apply for jobs. Sign in as a job seeker to
                  apply.
                </p>
              </>
            )}

            {isSeeker && applicationsPending && (
              <p className="text-sm text-white/80">Checking your applications…</p>
            )}

            {isSeeker && !applicationsPending && myApplication && (
              <>
                <p className="text-sm font-semibold text-white">Applied</p>
                <div className="mt-3 rounded-2xl bg-white/10 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/60">
                    Your score
                  </p>
                  <p className="mt-1 text-2xl font-bold text-white">
                    {typeof myApplication.score === 'number'
                      ? `${myApplication.score}%`
                      : '—'}
                  </p>
                  {typeof myApplication.passed === 'boolean' && (
                    <p className="mt-1 text-xs text-white/70">
                      {myApplication.passed ? 'Passed screening' : 'Below pass mark'}
                    </p>
                  )}
                </div>
                <Link
                  to="/my-applications"
                  className="mt-4 inline-flex w-full justify-center rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  View my applications
                </Link>
              </>
            )}

            {isSeeker && !applicationsPending && !myApplication && (
              <>
                <p className="text-sm text-white/80">
                  Ready to apply for this role?
                </p>
                <Link
                  to={`/apply/${job._id}`}
                  className="mt-4 inline-flex w-full justify-center rounded-full bg-brand-maple px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90"
                >
                  Apply now
                </Link>
                {job.screening?.hasScreening && (
                  <p className="mt-3 text-xs text-white/60">
                    Includes a {job.screening.questionsPerApplicant}-question
                    screening.
                  </p>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default JobDetails
