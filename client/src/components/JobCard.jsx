import { Link } from 'react-router-dom'
import CategoryIcon from './CategoryIcon.jsx'
import Icon from './Icon.jsx'
import JobShare from './JobShare.jsx'
import SaveJobButton from './SaveJobButton.jsx'
import { formatJobType, formatRelativeTime, formatSalary } from '../lib/format.js'

export function JobCardSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-slate-200" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded bg-slate-200" />
          <div className="h-3 w-1/2 rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-4 w-28 rounded bg-slate-100" />
        <div className="h-4 w-16 rounded-full bg-slate-100" />
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
        <div className="h-3 w-20 rounded bg-slate-100" />
        <div className="h-6 w-20 rounded-full bg-slate-100" />
      </div>
    </div>
  )
}

function JobCard({ job }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 motion-safe:hover:-translate-y-0.5 hover:border-brand-emerald/30 hover:shadow-md hover:shadow-slate-900/5">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-emerald/10">
          <CategoryIcon category={job.category} className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-brand-slate">
            <Link
              to={`/jobs/${job._id}`}
              className="transition-colors hover:text-brand-emerald"
            >
              {job.title}
            </Link>
          </h3>
          <p className="truncate text-sm text-slate-500">{job.company}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="map-pin" className="h-4 w-4 text-slate-400" />
          {job.location}
        </span>
        <span className="inline-flex items-center rounded-full bg-brand-mint px-2.5 py-0.5 text-xs font-semibold text-brand-emerald">
          {formatJobType(job.jobType)}
        </span>
      </div>

      <p className="mt-3 flex items-center justify-between gap-2 text-sm font-semibold text-brand-slate">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="wallet" className="h-4 w-4 shrink-0 text-slate-400" />
          {formatSalary(job.salaryMin, job.salaryMax, job.salaryPeriod)}
        </span>
        <span className="shrink-0 text-xs font-normal text-slate-400">
          {formatRelativeTime(job.createdAt)}
        </span>
      </p>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <JobShare job={job} />
        <div className="flex items-center gap-2">
          <SaveJobButton jobId={job._id} />
          <Link
            to={`/jobs/${job._id}`}
            className="tap-target flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
          >
            View job
          </Link>
        </div>
      </div>
    </article>
  )
}

export default JobCard
