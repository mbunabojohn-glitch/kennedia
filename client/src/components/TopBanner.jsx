import { Link } from 'react-router-dom'
import { topBanner } from '../data/banner.js'
import { useAuthStore } from '../store/authStore.js'

// One copy of the banner text. When `duplicate` is set the copy is rendered
// with plain spans (no links), so the aria-hidden marquee repeat never adds
// focusable elements that screen readers would skip over.
function BannerContent({ to, duplicate = false, className = '' }) {
  const Cta = duplicate ? 'span' : Link
  const ctaProps = duplicate ? {} : { to }

  return (
    <div
      className={`flex shrink-0 items-center gap-6 whitespace-nowrap px-6 py-0.5 text-sm ${className}`}
    >
      <span className="text-white/90">{topBanner.message}</span>
      <Cta
        {...ctaProps}
        className="text-xs font-bold uppercase tracking-wide text-emerald-200 underline underline-offset-4 transition-colors hover:text-emerald-100"
      >
        {topBanner.registerLabel}
      </Cta>
      <Cta
        {...ctaProps}
        className="rounded-full bg-brand-emerald px-4 py-1.5 text-xs font-bold text-emerald-100 transition-colors hover:bg-brand-emerald/90"
      >
        {topBanner.buttonLabel}
      </Cta>
    </div>
  )
}

// Dark green strip directly under the navbar. Hidden for employers; the call
// to action points signed-out visitors to sign up and signed-in job seekers to
// the job list.
function TopBanner() {
  const user = useAuthStore((state) => state.user)

  if (user?.role === 'employer') return null

  const to = user?.role === 'seeker' ? '/jobs' : '/signup'

  return (
    <div
      className="banner-viewport bg-[#0A2E2A] py-2.5"
      role="region"
      aria-label="Hiring announcement"
    >
      <div className="banner-track">
        <BannerContent to={to} />
        <BannerContent to={to} duplicate aria-hidden="true" className="banner-duplicate" />
      </div>
    </div>
  )
}

export default TopBanner
