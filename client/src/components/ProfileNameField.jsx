import { useState } from 'react'
import { useUpdateProfileName } from '../hooks/useMe.js'
import { fieldErrors } from '../lib/auth.js'
import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

const MIN_LENGTH = 2
const MAX_LENGTH = 80

// Editable "Full name" field, shared by the seeker profile page and the
// employer dashboard. Sign-up no longer asks for a name, so it may start as
// the one derived from the email; this lets the account owner correct it.
function ProfileNameField({ description, onSaved }) {
  const user = useAuthStore((state) => state.user)
  const mutation = useUpdateProfileName()
  const showToast = useToastStore((state) => state.show)

  const [name, setName] = useState(user?.name ?? '')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
      setError(`Name must be between ${MIN_LENGTH} and ${MAX_LENGTH} characters`)
      return
    }
    setError('')
    mutation.mutate(trimmed, {
      onSuccess: () => {
        showToast('Name updated')
        onSaved?.()
      },
      onError: (err) => {
        const issues = fieldErrors(err)
        setError(
          issues.name ||
            err?.message ||
            'Could not update your name. Please try again.',
        )
      },
    })
  }

  const unchanged = (user?.name ?? '').trim() === name.trim()

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 bg-white p-6"
    >
      <label
        htmlFor="profile-name"
        className="block text-sm font-semibold text-brand-slate"
      >
        Full name
      </label>
      {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex-1">
          <input
            id="profile-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-brand-slate outline-none transition placeholder:text-slate-400 focus:border-brand-green focus:ring-2 focus:ring-brand-green/25 ${
              error ? 'border-brand-maple' : 'border-slate-300'
            }`}
          />
          {error && (
            <p className="mt-1.5 text-xs font-medium text-brand-maple">
              {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={mutation.isPending || unchanged}
          className="inline-flex shrink-0 items-center justify-center rounded-full btn-primary px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? 'Saving…' : 'Save name'}
        </button>
      </div>
    </form>
  )
}

export default ProfileNameField
