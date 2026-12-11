import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

// A calm but clear warning shown wherever a seeker is about to act on a
// listing, with a one-click way to report a suspicious job. The report link
// sends the seeker to the contact form with the subject and message prefilled.
function ScamWarning({ job, className = '' }) {
  const params = new URLSearchParams({ subject: 'Report a listing' })
  if (job?._id) {
    params.set(
      'message',
      `I would like to report this listing: "${job.title}" at ${job.company} (Job ID: ${job._id}).`,
    )
  }

  return (
    <div
      className={`rounded-2xl border border-brand-maple/25 bg-brand-maple/10 px-4 py-3 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex items-start gap-2 text-sm text-brand-slate">
          <Icon
            name="alert-circle"
            className="mt-0.5 h-4 w-4 shrink-0 text-brand-maple"
          />
          <span>
            Kennedia Jobs never asks job seekers for payment. Never pay to
            apply for a job or to get a job. If a listing asks you for money,
            report it.
          </span>
        </p>
        <Link
          to={`/contact?${params.toString()}`}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-maple underline-offset-2 transition-colors hover:underline"
        >
          <Icon name="flag" className="h-4 w-4" />
          Report this job
        </Link>
      </div>
    </div>
  )
}

export default ScamWarning
