import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import GoogleButton from '../components/GoogleButton.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import { ME_QUERY_KEY } from '../hooks/useMe.js'
import { fieldErrors, homePathForRole, signupUser } from '../lib/auth.js'
import { useAuthStore } from '../store/authStore.js'

const INITIAL_FORM = { name: '', email: '', password: '', role: 'seeker' }

const ROLE_OPTIONS = [
  { value: 'seeker', label: 'I’m looking for a job' },
  { value: 'employer', label: 'I’m hiring' },
]

const inputClass = (hasError) =>
  `mt-2 w-full rounded-xl border px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40 ${
    hasError ? 'border-brand-maple' : 'border-slate-200'
  }`

function Signup() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const setUser = useAuthStore((state) => state.setUser)

  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const setRole = (role) => setForm((current) => ({ ...current, role }))

  // Shared by the email form and the Google button.
  const completeAuth = (user) => {
    setUser(user)
    queryClient.setQueryData(ME_QUERY_KEY, user)
    navigate(homePathForRole(user?.role), { replace: true })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrors({})
    setFormError('')
    setIsSubmitting(true)
    try {
      const data = await signupUser(form)
      completeAuth(data?.user ?? null)
    } catch (error) {
      const issues = fieldErrors(error)
      if (Object.keys(issues).length > 0) {
        setErrors(issues)
      } else {
        setFormError(error?.message || 'Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-brand-mint px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm shadow-slate-900/5">
        <div className="text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-brand-emerald text-lg font-extrabold leading-none text-white">
            K
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-slate">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Join Kennedia and get started in minutes.
          </p>
        </div>

        {formError && (
          <p className="mt-6 rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
            {formError}
          </p>
        )}

        <div className="mt-6">
          <GoogleButton
            role={form.role}
            onSuccess={completeAuth}
            onError={setFormError}
          />
        </div>

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
            or
          </span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <fieldset>
            <legend className="block text-sm font-semibold text-brand-slate">
              I am…
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ROLE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value)}
                  aria-pressed={form.role === option.value}
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition-colors ${
                    form.role === option.value
                      ? 'border-brand-emerald bg-brand-emerald text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {errors.role && (
              <p className="mt-1.5 text-xs font-medium text-brand-maple">
                {errors.role}
              </p>
            )}
          </fieldset>

          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-brand-slate"
            >
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Jane Doe"
              className={inputClass(errors.name)}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs font-medium text-brand-maple">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-brand-slate"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={inputClass(errors.email)}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-brand-maple">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-brand-slate"
            >
              Password
            </label>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              className={inputClass(errors.password)}
            />
            {errors.password ? (
              <p className="mt-1.5 text-xs font-medium text-brand-maple">
                {errors.password}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                At least 8 characters, with a letter and a number.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-maple px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Signup
