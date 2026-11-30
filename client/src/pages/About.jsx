import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import Icon from '../components/Icon.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

const values = [
  {
    icon: 'heart-pulse',
    title: 'People first',
    description:
      'Behind every listing is someone building a career and someone building a team. We design every screen around both of them.',
  },
  {
    icon: 'check',
    title: 'Clarity over noise',
    description:
      'Clear listings, honest screening and straightforward language. We remove guesswork so decisions are quicker and fairer.',
  },
  {
    icon: 'briefcase',
    title: 'Earned trust',
    description:
      'We protect your data, keep screening fair, and never sell your details on. Trust is the whole product.',
  },
]

function About() {
  usePageTitle('About us')

  return (
    <>
      <Reveal>
        <PageHeader
          title="About us"
          description="Kennedia connects people with work they can build a life around — and helps employers find the right person, faster."
        />
      </Reveal>

      {/* Mission */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            Our mission
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Our mission is to make hiring human again. Too often, applying for a
            job means sending an application into silence, and hiring means
            drowning in unsuitable ones. Kennedia exists to close that gap with
            listings that tell the truth, screening that respects everyone’s
            time, and tools that help employers see the people behind the
            paperwork.
          </p>
          <p className="mt-4 text-base text-slate-600">
            We believe a good job match changes more than a payslip. It shapes
            how someone spends their week, what they learn, and how they feel
            when they get home. That belief is why we take fairness and clarity
            seriously, at every step of the journey.
          </p>
        </Reveal>
      </section>

      {/* Story */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
                Our story
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Kennedia started with a simple frustration. A small team of us
                had each spent weeks applying for roles and hearing nothing
                back, while friends on the hiring side complained that every
                opening brought a flood of applications nobody had time to read
                properly. The problem was obvious: both sides were working hard
                and still missing each other.
              </p>
              <p className="mt-4 text-base text-slate-600">
                So we built the tool we wished existed. We started with a clean
                job board that told candidates what a role really involved, then
                added a screening quiz that turns a stack of applications into a
                ranked shortlist. What began as a weekend project for a handful
                of local employers has grown into a place where thousands of
                people search and apply every week.
              </p>
            </Reveal>

            <div className="rounded-3xl border border-slate-200 bg-brand-mint p-8">
              <p className="text-4xl font-extrabold tracking-tight text-brand-emerald sm:text-5xl">
                Since day one
              </p>
              <ul className="mt-6 space-y-4">
                {[
                  'Free for every job seeker, always.',
                  'Screening that is randomised and fairly scored.',
                  'No selling candidate data. Ever.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white">
                      <Icon name="check" className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium text-brand-slate">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            What we value
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Three ideas guide how we build and how we work.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-emerald text-white">
                <Icon name={value.icon} />
              </span>
              <h3 className="mt-4 text-base font-semibold text-brand-slate">
                {value.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Get in touch */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="rounded-3xl bg-brand-emerald px-6 py-12 text-center sm:px-12 sm:py-16">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Get in touch
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-white/80">
              Questions, feedback or a partnership idea? Our support team reads
              every message and usually replies within one working day.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/help-center"
                className="inline-flex rounded-full bg-brand-maple px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-maple/90"
              >
                Contact support
              </Link>
              <Link
                to="/jobs"
                className="inline-flex rounded-full border border-white/40 px-7 py-3 text-base font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse jobs
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />
    </>
  )
}

export default About
