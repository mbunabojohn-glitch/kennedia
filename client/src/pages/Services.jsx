import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import { services } from '../data/services.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { routeTitle } from '../data/routes.js'

function Services() {
  usePageTitle(routeTitle('/services'))

  return (
    <>
      <Reveal>
        <PageHeader
          title="Services"
          description="Practical support to help you write a stronger CV, find the right roles and grow your career."
        />
      </Reveal>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal
              key={service.slug}
              delay={index * 100}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-emerald text-white">
                {service.svgIcon ? (
                  <img
                    src={`/icons/${service.svgIcon}.svg`}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    className="h-6 w-6"
                  />
                ) : (
                  <Icon name={service.icon} />
                )}
              </span>
              <h2 className="mt-4 text-lg font-semibold text-brand-slate">
                {service.name}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {service.cardDescription}
              </p>
              <Link
                to={`/services/${service.slug}`}
                className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
              >
                View service
                <Icon name="chevron-right" className="h-4 w-4" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <Footer />
    </>
  )
}

export default Services
