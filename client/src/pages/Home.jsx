import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FaqAccordion from '../components/FaqAccordion.jsx'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import JobCard, { JobCardSkeleton } from '../components/JobCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { useJobs } from '../hooks/useJobs.js'
import { usePostJob } from '../hooks/usePostJob.js'
import { useStats } from '../hooks/useStats.js'
import {
  categories,
  faqs,
  heroQuickLinks,
  howItWorksSteps,
  screeningPoints,
  testimonials,
} from '../data/home.js'

const LATEST_JOBS_COUNT = 6
const FEATURED_COMPANIES_COUNT = 8

// Distinct company names, in the order they first appear in the job list.
function distinctCompanies(jobs = [], limit = FEATURED_COMPANIES_COUNT) {
  const companies = []
  const seen = new Set()
  for (const job of jobs) {
    const name = job.company?.trim()
    if (!name || seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    companies.push(name)
    if (companies.length === limit) break
  }
  return companies
}

function Home() {
  const navigate = useNavigate()
  const { to: postJobPath, onPostJob } = usePostJob()
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  // Drop an image entirely if the file fails to load, so no broken icon shows.
  const [heroImageFailed, setHeroImageFailed] = useState(false)
  const [teamImageFailed, setTeamImageFailed] = useState(false)

  const { data, isPending, isError, error, refetch } = useJobs({ page: 1 })
  const latestJobs = (data?.jobs ?? []).slice(0, LATEST_JOBS_COUNT)
  const companies = distinctCompanies(data?.jobs)

  const {
    data: stats,
    isPending: isStatsPending,
    isError: isStatsError,
    error: statsError,
    refetch: refetchStats,
  } = useStats()

  const statsItems = [
    { label: 'Live jobs', value: stats?.totalJobs ?? 0 },
    { label: 'Categories', value: stats?.totalCategories ?? 0 },
    { label: 'Employers', value: stats?.totalEmployers ?? 0 },
  ]

  const handleSearch = (event) => {
    event.preventDefault()

    const params = new URLSearchParams()
    if (keyword.trim()) params.set('keyword', keyword.trim())
    if (location.trim()) params.set('location', location.trim())

    const query = params.toString()
    navigate(query ? `/jobs?${query}` : '/jobs')
  }

  return (
    <>
      {/* (1) Hero */}
      <section className="bg-brand-mint">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div
            className={`grid items-center gap-10 lg:gap-16 ${
              heroImageFailed ? '' : 'lg:grid-cols-2'
            }`}
          >
            <div className="text-center lg:text-left">
              <Reveal>
                <h1 className="text-4xl font-extrabold tracking-tight text-brand-slate sm:text-5xl lg:text-6xl">
                  Find your next opportunity with Kennedia
                </h1>
                <p className="mt-5 text-lg text-slate-600">
                  Thousands of roles from coast to coast. Search by title, city,
                  or province and apply in minutes.
                </p>
              </Reveal>

              <form
                onSubmit={handleSearch}
                className="mt-8 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-900/5"
              >
                <div className="flex flex-col gap-2 lg:flex-row">
                  <div className="flex flex-1 items-center gap-2 rounded-xl px-3">
                    <Icon name="search" className="h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      aria-label="Job title or keyword"
                      placeholder="Job title or keyword"
                      value={keyword}
                      onChange={(event) => setKeyword(event.target.value)}
                      className="w-full bg-transparent py-3 text-sm text-brand-slate outline-none placeholder:text-slate-400"
                    />
                  </div>
                  <div className="hidden lg:my-2 lg:block lg:w-px lg:bg-slate-200" />
                  <div className="flex flex-1 items-center gap-2 rounded-xl px-3">
                    <Icon name="map-pin" className="h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      aria-label="City or province"
                      placeholder="City or province"
                      value={location}
                      onChange={(event) => setLocation(event.target.value)}
                      className="w-full bg-transparent py-3 text-sm text-brand-slate outline-none placeholder:text-slate-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-brand-maple px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-maple/90"
                  >
                    Search jobs
                  </button>
                </div>
              </form>

              <div className="mt-6 flex flex-wrap justify-center gap-2 lg:justify-start">
                {heroQuickLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-white hover:text-brand-emerald"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Portrait image: shown under the search on mobile, beside it on
                desktop. object-cover with top alignment keeps faces in frame. */}
            {!heroImageFailed && (
              <img
                src="/images/hero.webp"
                alt="A job seeker browsing new roles on the Kennedia app"
                width={1066}
                height={1600}
                decoding="async"
                onError={() => setHeroImageFailed(true)}
                className="h-[360px] w-full rounded-3xl border border-white/70 object-cover object-top shadow-2xl shadow-brand-emerald/20 sm:h-[440px] lg:h-[560px]"
              />
            )}
          </div>
        </div>
      </section>

      {/* (2) How it works */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div
            className={`grid items-center gap-10 ${
              teamImageFailed ? '' : 'lg:grid-cols-2 lg:gap-16'
            }`}
          >
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
                How it works
              </h2>
              <p className="mt-4 text-base text-slate-600">
                Land your next role in three simple steps.
              </p>

              <ol className="mt-8 space-y-6">
                {howItWorksSteps.map((step, index) => (
                  <Reveal
                    as="li"
                    key={step.title}
                    delay={index * 80}
                    className="flex gap-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-brand-slate">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>

            {!teamImageFailed && (
              <img
                src="/images/team.webp"
                alt="The Kennedia team collaborating around a table in the office"
                width={1600}
                height={1068}
                loading="lazy"
                decoding="async"
                onError={() => setTeamImageFailed(true)}
                className="aspect-[3/2] w-full rounded-3xl object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* (3) Browse by category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
          Browse by category
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category, index) => (
            <Reveal key={category.name} delay={index * 60} className="h-full">
              <Link
                to={`/jobs?category=${encodeURIComponent(category.name)}`}
                className="group flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition-all duration-200 motion-safe:hover:-translate-y-0.5 hover:border-brand-emerald/30 hover:bg-brand-mint"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-mint text-brand-emerald transition-colors duration-200 group-hover:bg-brand-emerald group-hover:text-white">
                  <Icon name={category.icon} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-brand-slate">
                    {category.name}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {category.count} jobs
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* (4) Latest jobs */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
              Latest jobs
            </h2>
            <Link
              to="/jobs"
              className="text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
            >
              View all jobs
            </Link>
          </div>

          {isPending && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: LATEST_JOBS_COUNT }, (_, index) => (
                <JobCardSkeleton key={index} />
              ))}
            </div>
          )}

          {isError && (
            <div className="mt-8 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
              <Icon
                name="alert-circle"
                className="mx-auto h-6 w-6 text-brand-maple"
              />
              <p className="mt-3 text-sm font-semibold text-brand-slate">
                We couldn’t load the latest jobs.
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

          {!isPending && !isError && latestJobs.length === 0 && (
            <p className="mt-8 text-sm text-slate-500">
              No jobs are listed yet. Check back soon.
            </p>
          )}

          {!isPending && !isError && latestJobs.length > 0 && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {latestJobs.map((job, index) => (
                <Reveal key={job._id} delay={index * 60} className="h-full">
                  <JobCard job={job} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* (5) Live stats */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal className="rounded-3xl border border-slate-200 bg-brand-mint px-6 py-10 sm:px-10">
          {isStatsError ? (
            <div className="text-center">
              <Icon
                name="alert-circle"
                className="mx-auto h-6 w-6 text-brand-maple"
              />
              <p className="mt-3 text-sm font-semibold text-brand-slate">
                We couldn’t load the latest numbers.
              </p>
              <p className="mt-1 text-sm text-slate-500">{statsError?.message}</p>
              <button
                type="button"
                onClick={() => refetchStats()}
                className="mt-4 rounded-full bg-brand-emerald px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-emerald/90"
              >
                Try again
              </button>
            </div>
          ) : (
            <dl className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {statsItems.map((item) => (
                <div key={item.label} className="text-center">
                  <dt className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    {item.label}
                  </dt>
                  <dd className="mt-2 text-4xl font-extrabold tracking-tight text-brand-emerald sm:text-5xl">
                    {isStatsPending ? (
                      <span className="mx-auto block h-10 w-24 animate-pulse rounded-lg bg-slate-200" />
                    ) : (
                      item.value.toLocaleString()
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Reveal>
      </section>

      {/* (6) Featured companies */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
          Featured companies
        </h2>
        <p className="mt-4 text-base text-slate-600">
          Teams hiring on Kennedia right now.
        </p>

        {isPending && (
          <ul className="mt-8 flex flex-wrap gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <li
                key={index}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3"
              >
                <span className="h-10 w-10 shrink-0 animate-pulse rounded-xl bg-slate-200" />
                <span className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              </li>
            ))}
          </ul>
        )}

        {isError && (
          <div className="mt-8 rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
            <Icon
              name="alert-circle"
              className="mx-auto h-6 w-6 text-brand-maple"
            />
            <p className="mt-3 text-sm font-semibold text-brand-slate">
              We couldn’t load the featured companies.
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

        {!isPending && !isError && companies.length === 0 && (
          <p className="mt-8 text-sm text-slate-500">
            No companies are listed yet. Check back soon.
          </p>
        )}

        {!isPending && !isError && companies.length > 0 && (
          <ul className="mt-8 flex flex-wrap gap-3">
            {companies.map((name, index) => (
              <Reveal
                as="li"
                key={name}
                delay={index * 60}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-emerald text-sm font-bold text-white">
                  {name.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-semibold text-brand-slate">
                  {name}
                </span>
              </Reveal>
            ))}
          </ul>
        )}
      </section>

      {/* (7) Smarter screening */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
              Smarter screening
            </h2>
            <p className="mt-4 text-base text-slate-600">
              Add a pool of 20 to 25 questions and let Kennedia run the first
              round for you.
            </p>
          </Reveal>

          <Reveal className="mt-10 grid gap-6 sm:grid-cols-3">
            {screeningPoints.map((point, index) => (
              <div
                key={point.title}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-emerald text-sm font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-base font-semibold text-brand-slate">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{point.description}</p>
              </div>
            ))}
          </Reveal>

          <div className="mt-10">
            <Link
              to={postJobPath}
              onClick={onPostJob}
              className="inline-flex rounded-full bg-brand-maple px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-maple/90"
            >
              Post a job
            </Link>
          </div>
        </div>
      </section>

      {/* (8) FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            Frequently asked questions
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Answers for job seekers and employers.
          </p>
          <FaqAccordion items={faqs} />
        </Reveal>
      </section>

      {/* (9) Testimonials */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            What people say
          </h2>
          <p className="mt-4 text-base text-slate-600">
            Sample testimonials for demo purposes.
          </p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Reveal
                as="figure"
                key={testimonial.name}
                delay={index * 80}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6"
              >
                <blockquote className="flex-1 text-sm text-slate-600">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-emerald/10 text-sm font-bold text-brand-emerald">
                    {testimonial.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-brand-slate">
                      {testimonial.name}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {testimonial.role}
                    </span>
                  </span>
                </figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* (10) Employer call to action */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal className="rounded-3xl bg-brand-emerald px-6 py-12 text-center sm:px-12 sm:py-16">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Hiring? Find your next great hire
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/80">
            Post your job and reach thousands of qualified candidates across
            Kennedia.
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
      </section>

      <Footer />
    </>
  )
}

export default Home
