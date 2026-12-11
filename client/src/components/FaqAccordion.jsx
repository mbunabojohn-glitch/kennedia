import { useState } from 'react'

function Chevron({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5.5 7.5 10 12l4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Keyboard-accessible FAQ list: each question is a native button that toggles
// its own answer, so Enter and Space work without extra key handling.
function FaqAccordion({ items }) {
  const [openIndex, setOpenIndex] = useState(null)

  return (
    <div className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        const panelId = `faq-panel-${index}`
        const buttonId = `faq-button-${index}`

        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-brand-mint focus-visible:bg-brand-mint"
              >
                <span className="min-w-0">
                  {item.audience && (
                    <span className="inline-flex rounded-full bg-brand-mint px-2.5 py-0.5 text-xs font-semibold text-brand-emerald">
                      {item.audience}
                    </span>
                  )}
                  <span
                    className={`block text-base font-semibold text-brand-slate ${
                      item.audience ? 'mt-2' : ''
                    }`}
                  >
                    {item.question}
                  </span>
                </span>
                <Chevron
                  className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
            >
              <p className="px-5 pb-5 text-sm text-slate-600">{item.answer}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default FaqAccordion
