import { Link } from 'react-router-dom'
import FaqAccordion from '../components/FaqAccordion.jsx'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import Reveal from '../components/Reveal.jsx'
import { services } from '../data/services.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { routeTitle } from '../data/routes.js'

// One shared layout for the three service pages. The document title comes from
// data/routes.js so it stays in a single place.
function ServiceDetail({ slug }) {
  const service = services.find((item) => item.slug === slug)
  usePageTitle(routeTitle(`/services/${slug}`))

  if (!service) return null

  const requestHref = `/contact?subject=${encodeURIComponent(service.subject)}`

  return (
    <>
      {/* Green hero band */}
      <section className="bg-brand-emerald">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-white/70">
            Services
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {service.name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">{service.tagline}</p>
          <div className="mt-8">
            <Link
              to={requestHref}
              className="inline-flex w-full items-center justify-center rounded-full btn-on-dark px-7 py-3 text-base font-semibold sm:w-auto"
            >
              Request this service
            </Link>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <p className="text-base text-slate-600">{service.intro}</p>
        </Reveal>
      </section>

      {/* What you get */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
              What you get
            </h2>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {service.benefits.map((benefit, index) => (
              <Reveal
                key={benefit}
                as="li"
                delay={index * 80}
                className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-emerald text-white">
                  <Icon name="check" className="h-4 w-4" />
                </span>
                <span className="text-sm text-slate-600">{benefit}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            How it works
          </h2>
        </Reveal>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {service.steps.map((step, index) => (
            <Reveal
              key={step.title}
              as="li"
              delay={index * 100}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-mint text-sm font-bold text-brand-emerald">
                {index + 1}
              </span>
              <h3 className="mt-4 text-base font-semibold text-brand-slate">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{step.description}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
              Frequently asked questions
            </h2>
          </Reveal>
          <FaqAccordion items={service.faqs} />
        </div>
      </section>

      {/* Call to action */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal className="rounded-3xl bg-brand-mint px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
            Ready to get started?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600">
            Tell us what you need and we will take it from there.
          </p>
          <div className="mt-8">
            <Link
              to={requestHref}
              className="inline-flex rounded-full btn-primary px-7 py-3 text-base font-semibold shadow-sm"
            >
              Request this service
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />
    </>
  )
}

export default ServiceDetail
