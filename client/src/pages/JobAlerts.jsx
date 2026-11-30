import { useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import {
  useCreateAlert,
  useDeleteAlert,
  useUpdateAlert,
} from '../hooks/useAlertMutations.js'
import { useAlerts } from '../hooks/useAlerts.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { formatJobType } from '../lib/format.js'
import { CATEGORY_OPTIONS, JOB_TYPE_OPTIONS } from '../store/jobFilters.js'
import { useToastStore } from '../store/toastStore.js'

const EMPTY_FORM = {
  keyword: '',
  location: '',
  category: '',
  jobType: '',
  frequency: 'daily',
}

const FREQUENCY_LABELS = { daily: 'Daily', weekly: 'Weekly' }

const fieldClass =
  'mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40'

function AlertChip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
      {children}
    </span>
  )
}

function JobAlerts() {
  usePageTitle('Job alerts')

  const { data, isPending, isError, error, refetch } = useAlerts()
  const createMutation = useCreateAlert()
  const updateMutation = useUpdateAlert()
  const deleteMutation = useDeleteAlert()
  const showToast = useToastStore((state) => state.show)

  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [alertToDelete, setAlertToDelete] = useState(null)

  const alerts = data?.alerts ?? []
  const limit = data?.limit ?? 5
  const atLimit = alerts.length >= limit

  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }))

  const handleCreate = async (event) => {
    event.preventDefault()
    setFormError('')
    try {
      await createMutation.mutateAsync(form)
      setForm(EMPTY_FORM)
      showToast('Job alert created')
    } catch (err) {
      setFormError(err?.message || 'Could not create this alert. Please try again.')
    }
  }

  const handleToggleActive = (alert) => {
    updateMutation.mutate(
      { id: alert._id, payload: { active: !alert.active } },
      {
        onSuccess: (updated) =>
          showToast(updated.active ? 'Alert resumed' : 'Alert paused'),
        onError: (err) =>
          showToast(err?.message || 'Could not update this alert.'),
      },
    )
  }

  const handleConfirmDelete = async () => {
    if (!alertToDelete) return
    try {
      await deleteMutation.mutateAsync(alertToDelete._id)
      showToast('Alert deleted')
    } catch (err) {
      showToast(err?.message || 'Could not delete this alert.')
    } finally {
      setAlertToDelete(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Job alerts"
        description="Save a search and we’ll keep an eye out for matching roles."
      />

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-2xl border border-brand-emerald/20 bg-brand-mint px-5 py-4">
          <Icon name="bell" className="mt-0.5 h-5 w-5 shrink-0 text-brand-emerald" />
          <p className="text-sm text-brand-slate">
            <span className="font-semibold">Email delivery is coming soon.</span>{' '}
            Your alerts are saved here for now — we won’t send any emails yet.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[22rem_1fr]">
          {/* Create form */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-lg font-bold tracking-tight text-brand-slate">
              Create an alert
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Leave a field blank to match anything.
            </p>

            {atLimit ? (
              <div className="mt-5 rounded-2xl bg-brand-mint px-4 py-4 text-sm text-brand-slate">
                You’ve reached the maximum of {limit} alerts. Delete one to add
                another.
              </div>
            ) : (
              <form onSubmit={handleCreate} className="mt-5 space-y-5">
                <div>
                  <label
                    htmlFor="alert-keyword"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Keyword
                  </label>
                  <input
                    id="alert-keyword"
                    type="text"
                    value={form.keyword}
                    onChange={(event) => setField('keyword', event.target.value)}
                    placeholder="Job title or keyword"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="alert-location"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Location
                  </label>
                  <input
                    id="alert-location"
                    type="text"
                    value={form.location}
                    onChange={(event) => setField('location', event.target.value)}
                    placeholder="City or province"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="alert-category"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Category
                  </label>
                  <select
                    id="alert-category"
                    value={form.category}
                    onChange={(event) => setField('category', event.target.value)}
                    className={fieldClass}
                  >
                    <option value="">Any category</option>
                    {CATEGORY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="alert-job-type"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Job type
                  </label>
                  <select
                    id="alert-job-type"
                    value={form.jobType}
                    onChange={(event) => setField('jobType', event.target.value)}
                    className={fieldClass}
                  >
                    <option value="">Any type</option>
                    {JOB_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="alert-frequency"
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Frequency
                  </label>
                  <select
                    id="alert-frequency"
                    value={form.frequency}
                    onChange={(event) => setField('frequency', event.target.value)}
                    className={fieldClass}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>

                {formError && (
                  <p className="rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-emerald px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {createMutation.isPending && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  )}
                  {createMutation.isPending ? 'Creating…' : 'Create alert'}
                </button>
              </form>
            )}
          </div>

          {/* Alert list */}
          <section>
            <h2 className="text-lg font-bold tracking-tight text-brand-slate">
              Your alerts
              {alerts.length > 0 && (
                <span className="ml-2 text-sm font-medium text-slate-400">
                  {alerts.length} of {limit}
                </span>
              )}
            </h2>

            {isPending && (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }, (_, index) => (
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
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
                  We couldn’t load your alerts.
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

            {!isPending && !isError && alerts.length === 0 && (
              <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-brand-mint p-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-emerald">
                  <Icon name="bell" className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-base font-bold tracking-tight text-brand-slate">
                  No alerts yet
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Create your first alert on the left and it will show up here.
                </p>
              </div>
            )}

            {!isPending && !isError && alerts.length > 0 && (
              <div className="mt-4 space-y-4">
                {alerts.map((alert) => {
                  const chips = [
                    alert.location,
                    alert.category,
                    alert.jobType ? formatJobType(alert.jobType) : '',
                    FREQUENCY_LABELS[alert.frequency] ?? alert.frequency,
                  ].filter(Boolean)

                  return (
                    <article
                      key={alert._id}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-brand-slate">
                            {alert.keyword ? `“${alert.keyword}”` : 'Any job'}
                          </h3>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {chips.map((chip) => (
                              <AlertChip key={chip}>{chip}</AlertChip>
                            ))}
                          </div>
                        </div>

                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            alert.active
                              ? 'bg-brand-mint text-brand-emerald'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {alert.active ? 'Active' : 'Paused'}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(alert)}
                          disabled={updateMutation.isPending}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Icon
                            name={alert.active ? 'pause' : 'play'}
                            className="h-3.5 w-3.5"
                          />
                          {alert.active ? 'Pause' : 'Resume'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAlertToDelete(alert)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-maple/30 hover:bg-brand-maple/10 hover:text-brand-maple"
                        >
                          <Icon name="trash" className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(alertToDelete)}
        title="Delete this alert?"
        message="You will stop matching new jobs to this search. This cannot be undone."
        confirmLabel="Delete alert"
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteMutation.isPending) setAlertToDelete(null)
        }}
      />

      <Footer />
    </>
  )
}

export default JobAlerts
