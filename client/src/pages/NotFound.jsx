import { Link } from 'react-router-dom'

// Friendly fallback for unknown URLs so the app never shows a blank page.
function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-brand-mint px-4 py-16 sm:px-6">
      <div className="text-center">
        <p className="text-7xl font-extrabold tracking-tight text-brand-emerald sm:text-9xl">
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-brand-slate sm:text-3xl">
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base text-slate-600">
          The page you’re looking for doesn’t exist or may have been moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-full bg-brand-maple px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-maple/90"
        >
          Back to home
        </Link>
      </div>
    </div>
  )
}

export default NotFound
