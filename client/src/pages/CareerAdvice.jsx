import { useState } from 'react'
import Footer from '../components/Footer.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import { careerGuides } from '../data/careerAdvice.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { routeTitle } from '../data/routes.js'

function CareerAdvice() {
  usePageTitle(routeTitle('/career-advice'))
  const [openIndex, setOpenIndex] = useState(null)

  return (
    <>
      <Reveal>
        <PageHeader
          title="Career advice"
          description="Six short guides on the moments that shape a career — from the first CV to the first 90 days in a new role."
        />
      </Reveal>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {careerGuides.map((guide, index) => {
            const isOpen = openIndex === index
            const panelId = `guide-panel-${index}`
            const buttonId = `guide-button-${index}`

            return (
              <Reveal key={guide.title} delay={index * 60}>
                <div
                  className={`rounded-2xl border bg-white transition-colors ${
                    isOpen ? 'border-brand-emerald/30' : 'border-slate-200'
                  }`}
                >
                  <h2>
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      className="flex w-full items-start justify-between gap-4 rounded-2xl p-6 text-left transition-colors hover:bg-brand-mint focus-visible:bg-brand-mint"
                    >
                      <span className="min-w-0">
                        <span className="block text-base font-semibold text-brand-slate">
                          {guide.title}
                        </span>
                        <span className="mt-1 block text-sm text-slate-600">
                          {guide.summary}
                        </span>
                      </span>
                      <Icon
                        name="chevron-right"
                        className={`mt-0.5 h-5 w-5 shrink-0 text-brand-emerald transition-transform duration-200 ${
                          isOpen ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                  </h2>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    hidden={!isOpen}
                  >
                    <ul className="space-y-3 border-t border-slate-200 px-6 py-5">
                      {guide.tips.map((tip) => (
                        <li key={tip} className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-mint text-brand-emerald">
                            <Icon name="check" className="h-3.5 w-3.5" />
                          </span>
                          <span className="text-sm text-slate-600">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      <Footer />
    </>
  )
}

export default CareerAdvice
