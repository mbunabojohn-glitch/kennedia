import Icon from './Icon.jsx'
import { useToastStore } from '../store/toastStore.js'

const BUTTON_CLASS =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald'

// Share group for a single job: WhatsApp, copy link and - on devices that
// support it - the native share sheet. No third-party scripts are used.
function JobShare({ job, className = '' }) {
  const showToast = useToastStore((state) => state.show)

  const url = `${window.location.origin}/jobs/${job._id}`
  const text = `${job.title} at ${job.company}, ${job.location} - apply on Kennedia Jobs: ${url}`
  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      showToast('Link copied to clipboard')
    } catch {
      showToast('Could not copy the link')
    }
  }

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title: job.title, text, url })
    } catch {
      // The seeker dismissed the share sheet - nothing to report.
    }
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share this job on WhatsApp"
        title="Share on WhatsApp"
        className={BUTTON_CLASS}
      >
        <Icon name="whatsapp" className="h-4 w-4" />
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy job link"
        title="Copy link"
        className={BUTTON_CLASS}
      >
        <Icon name="link" className="h-4 w-4" />
      </button>
      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          aria-label="Share this job"
          title="Share"
          className={BUTTON_CLASS}
        >
          <Icon name="share" className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

export default JobShare
