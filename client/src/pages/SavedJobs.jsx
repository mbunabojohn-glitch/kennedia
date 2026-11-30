import { useState } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import JobCard, { JobCardSkeleton } from '../components/JobCard.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { useSavedJobs } from '../hooks/useSavedJobs.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

const SKELETON_ROWS = 4

function SavedJobs() {
  usePageTitle('Saved jobs')
  const [page, setPage] = useState(1)
  const { data, isPending, isError, error, refetch } = useSavedJobs(page)

  const savedJobs = data?.savedJobs ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 1

  // If the last saved job on a page was removed, step back onto a real page.
  // Adjusting during render (rather than in an effect) lets React re-render
  // straight away without an extra committed pass.
  if (!isPending && page > totalPages) setPage(totalPages)

  return (
    <>
      <PageHeader
        title="Saved jobs"
        description="Keep the roles you like in one place so you can come back to them later."
      />

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-sm text-slate-500">
          {isPending
            ? 'Loading your saved jobs…'
            : `${total} saved job${total === 1 ? '' : 's'}`}
        </p>

        {isPending && (
          <div className="mt-6 grid gap-4">
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <JobCardSkeleton key={index} />
            ))}
          </div>
        )}

        {isError && (
          <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <Icon name="alert-circle" className="mx-auto h-6 w-6 text-brand-maple" />
            <p className="mt-3 text-sm font-semibold text-brand-slate">
              We couldn’t load your saved jobs.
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

        {!isPending && !isError && savedJobs.length === 0 && (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-brand-mint p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-emerald">
              <Icon name="bookmark" className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-lg font-bold tracking-tight text-brand-slate">
              No saved jobs yet
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Tap the bookmark on any job to keep it here for later.
            </p>
            <Link
              to="/jobs"
              className="mt-5 inline-flex rounded-full bg-brand-maple px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90"
            >
              Browse jobs
            </Link>
          </div>
        )}

        {!isPending && !isError && savedJobs.length > 0 && (
          <>
            <div className="mt-6 grid gap-4">
              {savedJobs.map((saved) => (
                <JobCard key={saved._id} job={saved.job} />
              ))}
            </div>

            {totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-8 flex items-center justify-between gap-4"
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

      <Footer />
    </>
  )
}

export default SavedJobs
