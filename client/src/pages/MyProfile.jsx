import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Icon from '../components/Icon.jsx'
import ProfileNameField from '../components/ProfileNameField.jsx'
import {
  TALENT_PROFILE_QUERY_KEY,
  useDeleteTalentProfile,
  useMyTalentProfile,
  useUpdateTalentConsent,
} from '../hooks/useTalentProfile.js'
import { formatRelativeTime } from '../lib/format.js'
import { useToastStore } from '../store/toastStore.js'

function MyProfile() {
  const { data, isPending, isError, error, refetch } = useMyTalentProfile()
  const consentMutation = useUpdateTalentConsent()
  const deleteMutation = useDeleteTalentProfile()
  const showToast = useToastStore((state) => state.show)
  const queryClient = useQueryClient()

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [showCv, setShowCv] = useState(false)

  const profile = data?.profile ?? null

  // The server mirrors the new name onto the talent-pool entry, so refetch it
  // to keep the card below in step.
  const handleNameSaved = () => {
    queryClient.invalidateQueries({ queryKey: TALENT_PROFILE_QUERY_KEY })
  }

  const handleConsent = (consent) => {
    consentMutation.mutate(consent, {
      onSuccess: () =>
        showToast(consent ? 'Consent given' : 'Consent withdrawn'),
      onError: (err) =>
        showToast(err?.message || 'Could not update your consent.'),
    })
  }

  const handleDelete = () => {
    deleteMutation.mutate(undefined, {
      onSuccess: () => {
        setConfirmOpen(false)
        showToast('Talent profile deleted')
      },
      onError: (err) =>
        showToast(err?.message || 'Could not delete your talent profile.'),
    })
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <p className="text-sm font-bold uppercase tracking-wide text-brand-emerald">
          Job seeker
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
          My profile
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          This is the profile Kennedia Jobs keeps for you in its talent pool. It
          is private - only you can see it, and it is never shown to employers
          or other job seekers.
        </p>
      </header>

      <div className="mt-6">
        <ProfileNameField
          description="This is the name employers see on your applications. You can change it at any time."
          onSaved={handleNameSaved}
        />
      </div>

      {isPending && (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-3xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="mt-6 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
          <Icon name="alert-circle" className="mx-auto h-6 w-6 text-brand-maple" />
          <p className="mt-3 text-sm font-semibold text-brand-slate">
            We couldn’t load your profile.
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

      {!isPending && !isError && !profile && (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-brand-mint p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-emerald">
            <Icon name="briefcase" className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-bold tracking-tight text-brand-slate">
            Nothing stored yet
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            When you apply for a job and agree to join the talent pool, a
            profile will appear here. You can see what is stored, withdraw your
            consent, or delete it at any time.
          </p>
          <Link
            to="/jobs"
            className="mt-5 inline-flex rounded-full btn-primary px-5 py-2.5 text-sm font-semibold"
          >
            Browse jobs
          </Link>
        </div>
      )}

      {!isPending && !isError && profile && (
        <div className="mt-6 space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-brand-slate">
                  {profile.headline || profile.name || 'Your profile'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">{profile.email}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Last updated {formatRelativeTime(profile.updatedAt)}
                </p>
              </div>
            </div>

            {
              // The AI match score and the skills derived from it are not shown
              // to the applicant - they are employer-only assessment values.
            }

            {profile.sourceJobs.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  From your applications
                </p>
                <ul className="mt-2 space-y-1">
                  {profile.sourceJobs.map((job) => (
                    <li key={job._id} className="text-sm text-slate-600">
                      {job.title}
                      {job.company ? ` · ${job.company}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {profile.cvText && (
              <div className="mt-5">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Stored CV text
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCv((open) => !open)}
                    className="text-xs font-semibold text-brand-emerald underline-offset-2 hover:underline"
                  >
                    {showCv ? 'Hide' : 'Show'}
                  </button>
                </div>
                {showCv && (
                  <p className="mt-2 max-h-64 overflow-y-auto whitespace-pre-line rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    {profile.cvText}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-brand-slate">
                  Talent pool consent
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {profile.consent
                    ? 'You have agreed to be kept in the talent pool for future opportunities.'
                    : 'You have withdrawn consent. Your profile is kept but not used for new opportunities.'}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  profile.consent
                    ? 'bg-brand-mint text-brand-emerald'
                    : 'bg-brand-maple/10 text-brand-maple'
                }`}
              >
                {profile.consent ? 'Consent given' : 'Consent withdrawn'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleConsent(!profile.consent)}
              disabled={consentMutation.isPending}
              className="mt-4 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald disabled:cursor-not-allowed disabled:opacity-60"
            >
              {consentMutation.isPending
                ? 'Updating…'
                : profile.consent
                  ? 'Withdraw consent'
                  : 'Give consent'}
            </button>
          </div>

          <div className="rounded-3xl border border-brand-maple/20 bg-white p-6">
            <p className="text-sm font-semibold text-brand-slate">
              Delete my talent profile
            </p>
            <p className="mt-1 text-sm text-slate-500">
              This permanently removes everything above from Kennedia Jobs’
              database. It cannot be undone.
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-maple px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90"
            >
              <Icon name="trash" className="h-4 w-4" />
              Delete my talent profile
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete your talent profile?"
        message="Everything stored in your talent profile will be removed from the database. This cannot be undone."
        confirmLabel="Delete profile"
        isPending={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}

export default MyProfile
