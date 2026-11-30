import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { usePostJob } from '../hooks/usePostJob.js'

const steps = [
  {
    title: 'Create your employer account',
    description:
      'Sign up free and add your company details. It takes a minute and there is no charge to get started.',
  },
  {
    title: 'Write the role',
    description:
      'Add the title, location, job type, salary and a clear description so the right people recognise the fit.',
  },
  {
    title: 'Add screening (optional)',
    description:
      'Build a pool of 20 to 25 multiple-choice questions and switch the screening quiz on for the role.',
  },
  {
    title: 'Publish and review',
    description:
      'Publish the listing, then open your dashboard to see applicants arrive with a score already attached.',
  },
]

const rankingPoints = [
  {
    title: 'Every answer is scored',
    description:
      'Each screening question carries a correct answer and a weight, so responses turn into a score with no manual marking.',
  },
  {
    title: 'Applicants are ordered for you',
    description:
      'Your applicant list is sorted by score, so the strongest matches sit at the top before you read a single application.',
  },
  {
    title: 'You stay in control',
    description:
      'You can open any application in full, ignore the ranking entirely, and decide who to take forward on your own terms.',
  },
]

function Employers() {
  usePageTitle('Employers')
  const { to: postJobPath, onPostJob } = usePostJob()

  return (
    <>
      <Reveal>
        <PageHeader
          title="Employers"
          description="Post a role in minutes, screen every applicant fairly, and spend your time on the candidates who actually fit."
        >
          <div className="mt-8">
            <Link
              to={postJobPath}
              onClick={onPostJob}
              className="inline-flex rounded-full bg-brand-maple px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-maple/90"
            >
              Post a job
            </Link>
          </div>
        </PageHeader>
      </Reveal>

      {/* How to post a job */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            How to post a job
          </h2>
          <p className="mt-4 max-w-2xl text-base text-slate-600">
            Four steps from a blank page to a live listing with ranked
            applicants.
          </p>
        </Reveal>

        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-emerald text-sm font-bold text-white">
                {index + 1}
              </span>
              <h3 className="mt-4 text-base font-semibold text-brand-slate">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Screening quiz */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
                The screening quiz
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Most openings attract far more applications than anyone has time
                to read properly. The screening quiz turns that flood into a
                shortlist by asking every applicant a short, relevant test
                before their application reaches you.
              </p>
              <p className="mt-4 text-base text-slate-600">
                You write a pool of 20 to 25 multiple-choice questions once and
                reuse it for every opening. Each applicant is served a
                randomised subset from that pool, so candidates sitting the same
                test side by side cannot share answers, and the questions stay
                fresh across a long hiring round.
              </p>
            </Reveal>

            <div className="rounded-3xl border border-slate-200 bg-white p-8">
              <h3 className="text-base font-semibold text-brand-slate">
                How ranking works
              </h3>
              <ul className="mt-6 space-y-5">
                {rankingPoints.map((point, index) => (
                  <li key={point.title} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-mint text-sm font-bold text-brand-emerald">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-brand-slate">
                        {point.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {point.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            Why employers use Kennedia
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            {
              icon: 'clock',
              title: 'Save hours in the first round',
              description:
                'Automatic scoring does the initial filtering so your team only reviews the applicants worth a closer look.',
            },
            {
              icon: 'search',
              title: 'Reach the right people',
              description:
                'Clear listings and targeted search put your role in front of candidates who are genuinely a fit.',
            },
            {
              icon: 'briefcase',
              title: 'Manage everything in one place',
              description:
                'Edit, close and review every listing, along with its applicants, from a single dashboard.',
            },
          ].map((benefit) => (
            <div
              key={benefit.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-emerald text-white">
                <Icon name={benefit.icon} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-brand-slate">
                {benefit.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="rounded-3xl bg-brand-emerald px-6 py-12 text-center sm:px-12 sm:py-16">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Ready to find your next great hire?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-white/80">
              Post your first role for free and let the screening do the
              heavy lifting.
            </p>
            <div className="mt-8">
              <Link
                to={postJobPath}
                onClick={onPostJob}
                className="inline-flex rounded-full bg-brand-maple px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-maple/90"
              >
                Post a job
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  )
}

export default Employers
