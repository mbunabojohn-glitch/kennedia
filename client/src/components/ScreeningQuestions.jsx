import { POOL_MAX, POOL_MIN, emptyQuestion, sampleQuestions } from '../lib/screening.js'

const PLUS_PATH = <path d="M12 5v14M5 12h14" />;

const fieldClass = (hasError) =>
  `mt-2 w-full rounded-xl border px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40 ${
    hasError ? 'border-brand-maple' : 'border-slate-200'
  }`

function ErrorText({ children }) {
  if (!children) return null
  return (
    <p className="mt-1.5 text-xs font-medium text-brand-maple">{children}</p>
  )
}

// Controlled editor for a job's optional screening pool.
// value: { questions, passMark, questionsPerApplicant }
function ScreeningQuestions({ value, onChange, errors = {}, questionErrors = [] }) {
  const { questions, passMark, questionsPerApplicant } = value
  const count = questions.length
  const inRange = count >= POOL_MIN && count <= POOL_MAX

  const updateQuestion = (index, patch) =>
    onChange({
      ...value,
      questions: questions.map((question, i) =>
        i === index ? { ...question, ...patch } : question,
      ),
    })

  const updateOption = (index, optionIndex, option) => {
    const question = questions[index]
    updateQuestion(index, {
      options: question.options.map((current, i) =>
        i === optionIndex ? option : current,
      ),
    })
  }

  const addVariant = (index) => {
    const question = questions[index]
    if (question.variants.length >= 2) return
    updateQuestion(index, { variants: [...question.variants, ''] })
  }

  const updateVariant = (index, variantIndex, variant) => {
    const question = questions[index]
    updateQuestion(index, {
      variants: question.variants.map((current, i) =>
        i === variantIndex ? variant : current,
      ),
    })
  }

  const removeVariant = (index, variantIndex) => {
    const question = questions[index]
    updateQuestion(index, {
      variants: question.variants.filter((_, i) => i !== variantIndex),
    })
  }

  const addQuestion = () =>
    onChange({ ...value, questions: [...questions, emptyQuestion()] })

  const removeQuestion = (index) =>
    onChange({
      ...value,
      questions: questions.filter((_, i) => i !== index),
    })

  const counterTone =
    count === 0 || inRange ? 'text-brand-emerald' : 'text-brand-maple'

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-brand-slate">
            Screening questions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Optional. Add a pool of questions and each applicant answers a
            random subset of them.
          </p>
        </div>
        <p className={`text-sm font-bold ${counterTone}`}>
          {count} of {POOL_MIN} to {POOL_MAX} questions
        </p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="passMark"
            className="block text-sm font-semibold text-brand-slate"
          >
            Pass mark (%)
          </label>
          <input
            id="passMark"
            type="number"
            min="0"
            max="100"
            value={passMark}
            onChange={(event) =>
              onChange({ ...value, passMark: event.target.value })
            }
            className={fieldClass(errors.passMark)}
          />
          <ErrorText>{errors.passMark}</ErrorText>
        </div>

        <div>
          <label
            htmlFor="questionsPerApplicant"
            className="block text-sm font-semibold text-brand-slate"
          >
            Questions per applicant
          </label>
          <input
            id="questionsPerApplicant"
            type="number"
            min="5"
            value={questionsPerApplicant}
            onChange={(event) =>
              onChange({ ...value, questionsPerApplicant: event.target.value })
            }
            className={fieldClass(errors.questionsPerApplicant)}
          />
          <ErrorText>{errors.questionsPerApplicant}</ErrorText>
        </div>
      </div>

      <ErrorText>{errors.screening}</ErrorText>

      {count > 0 && (
        <div className="mt-6 space-y-4">
          {questions.map((question, index) => {
            const questionError = questionErrors[index] ?? {}
            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-brand-slate">
                    Question {index + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeQuestion(index)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 transition-colors hover:border-brand-maple/30 hover:bg-brand-maple/10 hover:text-brand-maple"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-3">
                  <label
                    htmlFor={`question-text-${index}`}
                    className="block text-sm font-semibold text-brand-slate"
                  >
                    Question text
                  </label>
                  <input
                    id={`question-text-${index}`}
                    type="text"
                    value={question.text}
                    onChange={(event) =>
                      updateQuestion(index, { text: event.target.value })
                    }
                    placeholder="e.g. Which of these is a valid HTTP method?"
                    className={fieldClass(questionError.text)}
                  />
                  <ErrorText>{questionError.text}</ErrorText>
                </div>

                <fieldset className="mt-4">
                  <legend className="text-sm font-semibold text-brand-slate">
                    Options — select the correct one
                  </legend>
                  <div className="mt-2 space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${index}`}
                          id={`correct-${index}-${optionIndex}`}
                          checked={question.correctIndex === optionIndex}
                          onChange={() =>
                            updateQuestion(index, {
                              correctIndex: optionIndex,
                            })
                          }
                          aria-label={`Mark option ${optionIndex + 1} as correct`}
                          className="h-4 w-4 shrink-0 accent-brand-emerald"
                        />
                        <input
                          type="text"
                          value={option}
                          onChange={(event) =>
                            updateOption(index, optionIndex, event.target.value)
                          }
                          aria-label={`Option ${optionIndex + 1}`}
                          placeholder={`Option ${optionIndex + 1}`}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
                        />
                      </div>
                    ))}
                  </div>
                  <ErrorText>{questionError.options}</ErrorText>
                </fieldset>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-brand-slate">
                    Paraphrases (optional, up to 2)
                  </p>
                  <div className="mt-2 space-y-2">
                    {question.variants.map((variant, variantIndex) => (
                      <div key={variantIndex} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={variant}
                          onChange={(event) =>
                            updateVariant(index, variantIndex, event.target.value)
                          }
                          aria-label={`Paraphrase ${variantIndex + 1} for question ${index + 1}`}
                          placeholder="Ask the same question in different words"
                          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-brand-slate outline-none transition-colors placeholder:text-slate-400 focus:border-brand-emerald/40"
                        />
                        <button
                          type="button"
                          onClick={() => removeVariant(index, variantIndex)}
                          aria-label={`Remove paraphrase ${variantIndex + 1}`}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-colors hover:border-brand-maple/30 hover:bg-brand-maple/10 hover:text-brand-maple lg:h-10 lg:w-10"
                        >
                          <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                  {question.variants.length < 2 && (
                    <button
                      type="button"
                      onClick={() => addVariant(index)}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
                    >
                      <svg
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        {PLUS_PATH}
                      </svg>
                      Add paraphrase
                    </button>
                  )}
                  <ErrorText>{questionError.variants}</ErrorText>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {count === 0 && (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-brand-mint px-4 py-6 text-center text-sm text-slate-500">
          No screening questions yet. Add at least {POOL_MIN} to turn screening
          on.
        </p>
      )}

      <button
        type="button"
        onClick={addQuestion}
        className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {PLUS_PATH}
        </svg>
        Add question
      </button>

      {import.meta.env.DEV && (
        <button
          type="button"
          onClick={() => onChange({ ...value, questions: sampleQuestions() })}
          className="ml-3 mt-6 inline-flex items-center gap-1.5 rounded-full border border-dashed border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-500 transition-colors hover:border-brand-emerald/30 hover:bg-brand-mint hover:text-brand-emerald"
        >
          Fill with sample questions
        </button>
      )}
    </section>
  )
}

export default ScreeningQuestions
