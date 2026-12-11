import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CategoryIcon from '../components/CategoryIcon.jsx'
import Icon from '../components/Icon.jsx'
import { useJobApplications } from '../hooks/useApplications.js'
import { useUpdateApplicationStatus } from '../hooks/useApplicationMutations.js'
import { formatDate } from '../lib/format.js'

const SKELETON_ROWS = 4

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

const SORT_OPTIONS = [
  { value: 'score', label: 'AI match' },
  { value: 'cvScore', label: 'CV match' },
]

// The CV match badge is colour-coded with the brand palette: emerald for a
// strong match, slate for a partial one and maple for a weak one.
function cvBadgeClass(score) {
  if (score >= 75) return 'bg-brand-mint text-brand-emerald'
  if (score >= 50) return 'bg-slate-100 text-brand-slate'
  return 'bg-brand-maple/10 text-brand-maple'
}

function SkillChip({ label, tone }) {
  const styles =
    tone === 'matched'
      ? 'bg-brand-mint text-brand-emerald'
      : 'bg-slate-100 text-slate-500'

  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${styles}`}>
      {label}
    </span>
  )
}

function JobApplicants() {
  const { id } = useParams()
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState('score')
  const [actionError, setActionError] = useState('')

  const { data, isPending, isError, error, refetch } = useJobApplications(
    id,
    page,
    sort,
  )
  const statusMutation = useUpdateApplicationStatus()

  const applications = data?.applications ?? []
  const job = data?.job
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 1

  // Changing the sort starts again from the first page.
  const changeSort = (value) => {
    setSort(value)
    setPage(1)
  }

  const setStatus = async (applicationId, status) => {
    setActionError('')
    try {
      await statusMutation.mutateAsync({ id: applicationId, status })
    } catch (err) {
      setActionError(err?.message || 'Could not update this applicant.')
    }
  }

  const pendingId = statusMutation.isPending
    ? statusMutation.variables?.id
    : null

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
      >
        <Icon name="chevron-left" className="h-4 w-4" />
        Back to dashboard
      </Link>

      <header className="mt-6">
        <p className="text-sm font-bold uppercase tracking-wide text-brand-emerald">
          Applicants
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
          {job ? job.title : 'Job applicants'}
        </h1>
        {job && (
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <CategoryIcon category={job.category} className="h-4 w-4" />
            {job.company}
          </p>
        )}
        <p className="mt-2 text-sm text-slate-500">
          {isPending
            ? 'Loading applicants…'
            : `${total} applicant${total === 1 ? '' : 's'} · ranked by ${
                sort === 'cvScore' ? 'CV match' : 'AI match'
              }`}
        </p>
      </header>

      {!isPending && !isError && applications.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Sort applicants by"
            className="inline-flex rounded-full border border-slate-200 bg-white p-1"
          >
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => changeSort(option.value)}
                aria-pressed={sort === option.value}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  sort === option.value
                    ? 'bg-brand-emerald text-white'
                    : 'text-slate-600 hover:bg-brand-mint hover:text-brand-emerald'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            Scores are suggestions to help you shortlist - you make the final
            decision.
          </p>
        </div>
      )}

      {actionError && (
        <p className="mt-6 rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
          {actionError}
        </p>
      )}

      {isPending && (
        <div className="mt-6 space-y-3">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
          <Icon name="alert-circle" className="mx-auto h-6 w-6 text-brand-maple" />
          <p className="mt-3 text-sm font-semibold text-brand-slate">
            We couldn’t load these applicants.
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
            Applicants will appear here as soon as they apply.
          </p>
        </div>
      )}

      {!isPending && !isError && applications.length > 0 && (
        <>
          <div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold text-brand-slate">
                    Applicant
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold text-brand-slate">
                    Cover note
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold text-brand-slate">
                    AI match (a guide, not a decision)
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold text-brand-slate">
                    CV match
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold text-brand-slate">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3 font-semibold text-brand-slate">
                    Applied
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3 text-right font-semibold text-brand-slate"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((application) => {
                  const hasScore = typeof application.score === 'number'
                  const hasCv = typeof application.cvScore === 'number'
                  const isBusy = pendingId === application._id

                  return (
                    <tr key={application._id}>
                      <td className="px-5 py-4">
                        <span className="font-semibold text-brand-slate">
                          {application.name}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-400">
                          {application.email}
                        </span>
                      </td>
                      <td className="max-w-xs px-5 py-4 text-slate-600">
                        <span className="line-clamp-2">
                          {application.coverNote || '—'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-semibold text-brand-slate">
                          {hasScore ? `${application.score}%` : '—'}
                        </span>
                        {typeof application.passed === 'boolean' && (
                          <span
                            className={`mt-0.5 block text-xs font-semibold ${
                              application.passed
                                ? 'text-brand-emerald'
                                : 'text-brand-maple'
                            }`}
                          >
                            {application.passed ? 'Passed' : 'Below pass mark'}
                          </span>
                        )}
                      </td>
                      <td className="max-w-sm px-5 py-4 align-top">
                        {hasCv ? (
                          <div>
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cvBadgeClass(
                                application.cvScore,
                              )}`}
                            >
                              {application.cvScore}% match
                            </span>
                            {application.matchedSkills.length > 0 && (
                              <div className="mt-2 flex flex-wrap items-center gap-1">
                                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                  Matched
                                </span>
                                {application.matchedSkills.map((skill) => (
                                  <SkillChip key={skill} label={skill} tone="matched" />
                                ))}
                              </div>
                            )}
                            {application.missingSkills.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                  Missing
                                </span>
                                {application.missingSkills.map((skill) => (
                                  <SkillChip key={skill} label={skill} />
                                ))}
                              </div>
                            )}
                            {application.cvReason && (
                              <p className="mt-2 text-xs text-slate-500">
                                {application.cvReason}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            STATUS_STYLES[application.status] ??
                            STATUS_STYLES.submitted
                          }`}
                        >
                          {STATUS_LABELS[application.status] ??
                            application.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(application.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setStatus(application._id, 'shortlisted')}
                            disabled={
                              isBusy || application.status === 'shortlisted'
                            }
                            className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                          >
                            Shortlist
                          </button>
                          <button
                            type="button"
                            onClick={() => setStatus(application._id, 'rejected')}
                            disabled={isBusy || application.status === 'rejected'}
                            className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-brand-maple transition-colors hover:border-brand-maple/30 hover:bg-brand-maple/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-brand-maple"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-6 flex items-center justify-between gap-4"
            >
              <button
                type="button"
                onClick={() => setPage(page - 1)}
                disabled={page <= 1}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
              >
                <Icon name="chevron-left" className="h-4 w-4" />
                Previous
              </button>
              <span className="text-sm text-slate-500">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
              >
                Next
                <Icon name="chevron-right" className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}

export default JobApplicants
