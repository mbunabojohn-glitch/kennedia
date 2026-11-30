import { Link } from 'react-router-dom'
import { footerColumns } from '../data/home.js'
import { usePostJob } from '../hooks/usePostJob.js'

// Site footer, shared by the home page and every content page.
function Footer() {
  const { to: postJobPath, onPostJob } = usePostJob()

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h2 className="text-sm font-bold uppercase tracking-wide text-brand-slate">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.postJob ? postJobPath : link.to}
                      onClick={link.postJob ? onPostJob : undefined}
                      className="text-sm text-slate-500 transition-colors hover:text-brand-emerald"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6">
          <p className="text-sm text-slate-500">
            © Kennedia Consulting Limited
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
