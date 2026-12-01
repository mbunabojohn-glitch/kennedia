import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'
import { useSaveJob, useUnsaveJob } from '../hooks/useSavedJobMutations.js'
import { useSavedJobIds } from '../hooks/useSavedJobs.js'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

const ICON_BASE =
  'inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors lg:h-9 lg:w-9'
const ICON_SAVED = 'border-brand-emerald/30 bg-brand-mint text-brand-emerald'
const ICON_UNSAVED =
  'border-slate-200 text-slate-500 hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald'

const FULL_BASE =
  'inline-flex w-full items-center justify-center gap-2 rounded-full border px-6 py-3 text-sm font-semibold transition-colors'
const FULL_SAVED = 'border-brand-emerald bg-brand-mint text-brand-emerald'
const FULL_UNSAVED =
  'border-slate-200 bg-white text-slate-600 hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald'

// The bookmark control. It is hidden for employers, sends signed-out visitors
// to /login, and toggles with an optimistic update for job seekers. `variant`
// is "icon" (job cards) or "full" (job details).
function SaveJobButton({ jobId, variant = 'icon' }) {
  const user = useAuthStore((state) => state.user)
  const showToast = useToastStore((state) => state.show)
  const isSeeker = user?.role === 'seeker'

  const { data: savedIds } = useSavedJobIds({ enabled: isSeeker })
  const saveMutation = useSaveJob()
  const unsaveMutation = useUnsaveJob()

  // Employers never see the control.
  if (user?.role === 'employer') return null

  const label = variant === 'full' ? 'text' : 'icon'

  // Signed-out visitors: the same control, but it leads to the login page.
  if (!user) {
    return (
      <Link
        to="/login"
        className={
          variant === 'full'
            ? `${FULL_BASE} ${FULL_UNSAVED}`
            : `${ICON_BASE} ${ICON_UNSAVED}`
        }
        aria-label="Log in to save this job"
        title="Log in to save this job"
      >
        <Icon name="bookmark" className="h-4 w-4" />
        {label === 'text' && 'Log in to save'}
      </Link>
    )
  }

  const isSaved = savedIds?.has(jobId) ?? false
  const isPending = saveMutation.isPending || unsaveMutation.isPending

  const handleClick = () => {
    const message = isSaved ? 'Removed from saved jobs' : 'Saved to your list'
    const options = {
      onSuccess: () => showToast(message),
      onError: (error) =>
        showToast(error?.message || 'Something went wrong. Please try again.'),
    }

    if (isSaved) unsaveMutation.mutate(jobId, options)
    else saveMutation.mutate(jobId, options)
  }

  const content = (
    <>
      <Icon name="bookmark" className="h-4 w-4" filled={isSaved} />
      {label === 'text' && (isSaved ? 'Saved' : 'Save job')}
    </>
  )

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={isSaved}
      aria-label={isSaved ? 'Remove from saved jobs' : 'Save this job'}
      title={isSaved ? 'Remove from saved jobs' : 'Save this job'}
      className={
        variant === 'full'
          ? `${FULL_BASE} ${isSaved ? FULL_SAVED : FULL_UNSAVED} disabled:cursor-not-allowed disabled:opacity-70`
          : `${ICON_BASE} ${isSaved ? ICON_SAVED : ICON_UNSAVED} disabled:cursor-not-allowed disabled:opacity-70`
      }
    >
      {content}
    </button>
  )
}

export default SaveJobButton
