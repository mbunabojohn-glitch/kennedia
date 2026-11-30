import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Icon from '../components/Icon.jsx'
import { useDeleteJob } from '../hooks/useJobMutations.js'
import { useMyJobs } from '../hooks/useMyJobs.js'
import { formatDate, formatJobType } from '../lib/format.js'
import { useAuthStore } from '../store/authStore.js'

const SKELETON_ROWS = 4

const actionClass =
  'inline-flex items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold transition-colors'

function Dashboard() {
  const user = useAuthStore((state) => state.user)
  const [page, setPage] = useState(1)
  const [jobToDelete, setJobToDelete] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const { data, isPending, isError, error, refetch } = useMyJobs(page)
  const deleteMutation = useDeleteJob()

  const jobs = data?.jobs ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 1

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return
    setDeleteError('')
    try {
      await deleteMutation.mutateAsync(jobToDelete._id)
      // If the last job on this page is gone, step back a page.
      if (jobs.length === 1 && page > 1) setPage(page - 1)
      setJobToDelete(null)
    } catch (err) {
      setJobToDelete(null)
      setDeleteError(
        err?.message || 'Could not delete this job. Please try again.',
      )
    }
  }

  const closeDialog = () => {
    if (deleteMutation.isPending) return
    setJobToDelete(null)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-brand-emerald">
            Employer dashboard
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            Welcome, {user?.name || 'there'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your job listings and find the right candidates.
          </p>
        </div>
        <Link
          to="/dashboard/jobs/new"
          className="rounded-full bg-brand-maple px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-maple/90"
        >
          Post a new job
        </Link>
      </header>

      {deleteError && (
        <p className="mt-6 rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
          {deleteError}
        </p>
      )}

      {/* Stat row */}
      <div className="mt-8">
        <div className="inline-block min-w-[12rem] rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-3xl font-bold tracking-tight text-brand-slate">
            {isPending ? '—' : total}
          </p>
          <p className="mt-1 text-sm text-slate-500">Total jobs posted</p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-bold tracking-tight text-brand-slate">
          Your jobs
        </h2>

        {isPending && (
          <div className="mt-4 space-y-3">
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        )}

        {isError && (
          <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <Icon
              name="alert-circle"
              className="mx-auto h-6 w-6 text-brand-maple"
            />
            <p className="mt-3 text-sm font-semibold text-brand-slate">
              We couldn’t load your jobs.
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

        {!isPending && !isError && jobs.length === 0 && (
          <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-brand-mint p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-emerald">
              <Icon name="briefcase" className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold tracking-tight text-brand-slate">
              No jobs posted yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Post your first role and start reaching candidates across
              Kennedia.
            </p>
            <Link
              to="/dashboard/jobs/new"
              className="mt-5 inline-flex rounded-full bg-brand-maple px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90"
            >
              Post a new job
            </Link>
          </div>
        )}

        {!isPending && !isError && jobs.length > 0 && (
          <>
            <div className="mt-4 overflow-x-auto rounded-3xl border border-slate-200 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-5 py-3 font-semibold text-brand-slate"
                    >
                      Title
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 font-semibold text-brand-slate"
                    >
                      Location
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 font-semibold text-brand-slate"
                    >
                      Job type
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 font-semibold text-brand-slate"
                    >
                      Posted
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
                  {jobs.map((job) => (
                    <tr key={job._id}>
                      <td className="px-5 py-4">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="font-semibold text-brand-slate transition-colors hover:text-brand-emerald"
                        >
                          {job.title}
                        </Link>
                        <span className="mt-0.5 block text-xs text-slate-400">
                          {job.company}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {job.location}
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-brand-mint px-2.5 py-0.5 text-xs font-semibold text-brand-emerald">
                          {formatJobType(job.jobType)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {formatDate(job.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/dashboard/jobs/${job._id}/applicants`}
                            className={`${actionClass} text-brand-emerald hover:border-brand-emerald/30 hover:bg-brand-mint`}
                          >
                            Applicants
                          </Link>
                          <Link
                            to={`/dashboard/jobs/${job._id}/edit`}
                            className={`${actionClass} text-slate-600 hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald`}
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('')
                              setJobToDelete(job)
                            }}
                            className={`${actionClass} text-brand-maple hover:border-brand-maple/30 hover:bg-brand-maple/10`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
      </section>

      <ConfirmDialog
        open={Boolean(jobToDelete)}
        title="Delete this job?"
        message={
          jobToDelete
            ? `“${jobToDelete.title}” will be permanently removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete job"
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={closeDialog}
      />
    </div>
  )
}

export default Dashboard
