import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import GoogleButton from '../components/GoogleButton.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import { ME_QUERY_KEY } from '../hooks/useMe.js'
import {
  fieldErrors,
  googleSignInEnabled,
  homePathForRole,
  signupUser,
} from '../lib/auth.js'
import { useAuthStore } from '../store/authStore.js'

const INITIAL_FORM = { email: '', password: '', role: 'seeker' }

const ROLE_OPTIONS = [
  { value: 'seeker', label: 'I’m looking for a job' },
  { value: 'employer', label: 'I’m hiring' },
]

const labelClass =
  'block text-xs font-semibold uppercase tracking-wide text-slate-500'

const inputClass = (hasError) =>
  `mt-2 w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-brand-slate outline-none transition placeholder:text-slate-400 focus:border-brand-green focus:ring-2 focus:ring-brand-green/25 ${
    hasError ? 'border-brand-maple' : 'border-slate-300'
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
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-900/10">
        {/* Brand-green header: tab switcher, title and subtitle */}
        <div className="bg-brand-green px-6 pb-8 pt-6 sm:px-8">
          <nav
            aria-label="Switch between login and sign up"
            className="flex rounded-full bg-white/15 p-1"
          >
            <Link
              to="/login"
              className="flex-1 rounded-full px-4 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Login
            </Link>
            <Link
              to="/signup"
              aria-current="page"
              className="flex-1 rounded-full bg-white px-4 py-2 text-center text-sm font-semibold text-brand-green"
            >
              Sign up
            </Link>
          </nav>

          <h1 className="mt-6 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-white/80">
            Join Kennedia Jobs and get started in minutes.
          </p>
        </div>

        {/* White form area */}
        <div className="px-6 py-8 sm:px-8">
          {formError && (
            <p className="mb-6 rounded-xl bg-brand-maple/10 px-4 py-3 text-sm font-medium text-brand-maple">
              {formError}
            </p>
          )}

          {googleSignInEnabled && (
            <>
              <GoogleButton
                role={form.role}
                onSuccess={completeAuth}
                onError={setFormError}
              />

              <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  or
                </span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <fieldset>
              <legend className={labelClass}>I am…</legend>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {ROLE_OPTIONS.map((option) => {
                  const isSelected = form.role === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setRole(option.value)}
                      aria-pressed={isSelected}
                      className={`rounded-xl border-2 px-3 py-4 text-center text-sm font-semibold transition ${
                        isSelected
                          ? 'border-brand-green bg-brand-mint text-brand-green'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-brand-green/40 hover:bg-brand-mint'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
              {errors.role && (
                <p className="mt-1.5 text-xs font-medium text-brand-maple">
                  {errors.role}
                </p>
              )}
            </fieldset>

            <div>
              <label htmlFor="email" className={labelClass}>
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
              <label htmlFor="password" className={labelClass}>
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
              className="inline-flex w-full items-center justify-center gap-2 rounded-full btn-primary px-6 py-3 text-sm font-semibold"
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
              className="font-semibold text-brand-green transition-colors hover:text-brand-green-dark"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup
