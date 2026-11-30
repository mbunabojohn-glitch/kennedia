// Shared mint page header used across every content page so headings,
// spacing and the brand background stay consistent.
function PageHeader({ title, description, children }) {
  return (
    <section className="bg-brand-mint">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-slate sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-lg text-slate-600">{description}</p>
        )}
        {children}
      </div>
    </section>
  )
}

export default PageHeader
