import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { useMyApplications } from '../hooks/useApplications.js'
import { formatRelativeTime } from '../lib/format.js'

const STATUS_STYLES = {
  submitted: 'bg-slate-100 text-slate-600',
  shortlisted: 'bg-brand-mint text-brand-emerald',
  rejected: 'bg-brand-maple/10 text-brand-maple',
}

const STATUS_LABELS = {
  submitted: 'Submitted',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
}

function MyApplications() {
  const { data, isPending, isError, error, refetch } = useMyApplications()

  const applications = data?.applications ?? []

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-brand-emerald">
          Job seeker
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
          My applications
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {isPending
            ? 'Loading your applications…'
            : `${applications.length} application${applications.length === 1 ? '' : 's'}`}
        </p>
      </header>

      {isPending && (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
          <Icon name="alert-circle" className="mx-auto h-6 w-6 text-brand-maple" />
          <p className="mt-3 text-sm font-semibold text-brand-slate">
            We couldn’t load your applications.
          </p>
          <p className="mt-1 text-sm text-slate-500">{error?.message}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-full bg-brand-emerald px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90"
          >
            Try again
          </button>
        </div>
      )}

      {!isPending && !isError && applications.length === 0 && (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-brand-mint p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-emerald">
            <Icon name="briefcase" className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-bold tracking-tight text-brand-slate">
            No applications yet
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Find a role you like and apply - your applications will show up here.
          </p>
          <Link
            to="/jobs"
            className="mt-5 inline-flex rounded-full bg-brand-maple px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90"
          >
            Browse jobs
          </Link>
        </div>
      )}

      {!isPending && !isError && applications.length > 0 && (
        <div className="mt-6 space-y-4">
          {applications.map((application) => {
            const statusStyle =
              STATUS_STYLES[application.status] ?? STATUS_STYLES.submitted
            const hasScore = typeof application.score === 'number'

            return (
              <article
                key={application._id}
                className="rounded-3xl border border-slate-200 bg-white p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    {application.job ? (
                      <Link
                        to={`/jobs/${application.job._id}`}
                        className="text-lg font-bold text-brand-slate transition-colors hover:text-brand-emerald"
                      >
                        {application.job.title}
                      </Link>
                    ) : (
                      <span className="text-lg font-bold text-brand-slate">
                        Job no longer available
                      </span>
                    )}
                    <p className="mt-1 text-sm text-slate-500">
                      {application.job?.company}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Applied {formatRelativeTime(application.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Score
                      </p>
                      <p className="text-xl font-bold text-brand-slate">
                        {hasScore ? `${application.score}%` : '—'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}
                    >
                      {STATUS_LABELS[application.status] ?? application.status}
                    </span>
                  </div>
                </div>

                {application.coverNote && (
                  <p className="mt-4 whitespace-pre-line rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    {application.coverNote}
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyApplications
