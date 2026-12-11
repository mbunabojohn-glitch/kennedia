import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import JobCard, { JobCardSkeleton } from '../components/JobCard.jsx'
import { useJobs } from '../hooks/useJobs.js'
import { NIGERIAN_STATES } from '../data/nigeria.js'
import {
  CATEGORY_OPTIONS,
  JOB_TYPE_OPTIONS,
  useJobFilters,
} from '../store/jobFilters.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { routeTitle } from '../data/routes.js'

const FILTER_KEYS = ['keyword', 'location', 'category', 'jobType']
const SKELETON_ROWS = 6

const paramsToFilters = (searchParams) => ({
  keyword: searchParams.get('keyword') ?? '',
  location: searchParams.get('location') ?? '',
  category: searchParams.get('category') ?? '',
  jobType: searchParams.get('jobType') ?? '',
  page: Math.max(Number.parseInt(searchParams.get('page'), 10) || 1, 1),
})

const filtersToParams = (filters) => {
  const params = new URLSearchParams()
  for (const key of FILTER_KEYS) {
    if (filters[key]) params.set(key, filters[key])
  }
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

function RadioRow({ name, value, label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-slate-600 transition-colors hover:bg-brand-mint">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 accent-brand-emerald"
      />
      {label}
    </label>
  )
}

function Jobs() {
  usePageTitle(routeTitle('/jobs'))
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const { keyword, location, category, jobType, page, setFilter, setPage, reset } =
    useJobFilters()

  // URL -> store, so hero searches, category links and back/forward work.
  useEffect(() => {
    const next = paramsToFilters(searchParams)
    const current = useJobFilters.getState()
    const changed =
      FILTER_KEYS.some((key) => current[key] !== next[key]) ||
      current.page !== next.page
    if (changed) useJobFilters.setState(next)
  }, [searchParams])

  // store -> URL, so the current filters stay shareable.
  useEffect(() => {
    const next = filtersToParams({ keyword, location, category, jobType, page })
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true })
    }
  }, [keyword, location, category, jobType, page, searchParams, setSearchParams])

  const { data, isPending, isFetching, isError, error, refetch } = useJobs({
    keyword,
    location,
    category,
    jobType,
    page,
  })

  const jobs = data?.jobs ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 1
  const hasFilters = Boolean(keyword || location || category || jobType)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            Browse jobs
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isPending
              ? 'Loading jobs…'
              : `${total} job${total === 1 ? '' : 's'} found`}
            {isFetching && !isPending ? ' · updating…' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          aria-expanded={filtersOpen}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald lg:hidden"
        >
          <Icon name="sliders" className="h-4 w-4" />
          Filters
        </button>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[18rem_1fr]">
        {/* Filters sidebar */}
        <aside className={filtersOpen ? 'block' : 'hidden lg:block'}>
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide text-brand-slate">
                Filters
              </h2>
              {hasFilters && (
                <button
                  type="button"
                  onClick={reset}
                  className="text-xs font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
                >
                  Clear all
                </button>
              )}
            </div>

            <div>
              <label
                htmlFor="filter-keyword"
                className="block text-sm font-semibold text-brand-slate"
              >
                Keyword
              </label>
              <input
                id="filter-keyword"
                type="text"
                value={keyword}
                onChange={(event) => setFilter('keyword', event.target.value)}
                placeholder="Job title or keyword"
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
              />
            </div>

            <div>
              <label
                htmlFor="filter-location"
                className="block text-sm font-semibold text-brand-slate"
              >
                Location
              </label>
              <input
                id="filter-location"
                type="text"
                value={location}
                onChange={(event) => setFilter('location', event.target.value)}
                placeholder="City or state"
                list="jobs-location-options"
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
              />
              <datalist id="jobs-location-options">
                {NIGERIAN_STATES.map((state) => (
                  <option key={state} value={state} />
                ))}
              </datalist>
            </div>

            <fieldset>
              <legend className="text-sm font-semibold text-brand-slate">
                Category
              </legend>
              <div className="mt-2 space-y-0.5">
                <RadioRow
                  name="category"
                  value=""
                  label="All categories"
                  checked={category === ''}
                  onChange={() => setFilter('category', '')}
                />
                {CATEGORY_OPTIONS.map((option) => (
                  <RadioRow
                    key={option}
                    name="category"
                    value={option}
                    label={option}
                    checked={category === option}
                    onChange={() => setFilter('category', option)}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold text-brand-slate">
                Job type
              </legend>
              <div className="mt-2 space-y-0.5">
                <RadioRow
                  name="jobType"
                  value=""
                  label="All types"
                  checked={jobType === ''}
                  onChange={() => setFilter('jobType', '')}
                />
                {JOB_TYPE_OPTIONS.map((option) => (
                  <RadioRow
                    key={option.value}
                    name="jobType"
                    value={option.value}
                    label={option.label}
                    checked={jobType === option.value}
                    onChange={() => setFilter('jobType', option.value)}
                  />
                ))}
              </div>
            </fieldset>
          </div>
        </aside>

        {/* Results */}
        <section>
          {isPending && (
            <div className="grid gap-4">
              {Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <JobCardSkeleton key={index} />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
              <Icon
                name="alert-circle"
                className="mx-auto h-6 w-6 text-brand-maple"
              />
              <p className="mt-3 text-sm font-semibold text-brand-slate">
                We couldn’t load jobs right now.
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
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-brand-slate">
                No jobs match your filters.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try a different keyword, location or category.
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={reset}
                  className="mt-4 rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {!isPending && !isError && jobs.length > 0 && (
            <>
              <div className="grid gap-4">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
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
      </div>
    </div>
  )
}

export default Jobs
