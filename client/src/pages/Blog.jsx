import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import { blogPosts } from '../data/blog.js'
import { formatDate } from '../lib/format.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { routeTitle } from '../data/routes.js'

function Blog() {
  usePageTitle(routeTitle('/blog'))

  return (
    <>
      <Reveal>
        <PageHeader
          title="Blog"
          description="Practical reads on job hunting, hiring and the world of work — written to be useful on the same day you read them."
        />
      </Reveal>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post, index) => (
            <Reveal key={post.slug} delay={index * 60} className="h-full">
              <Link
                to={`/blog/${post.slug}`}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:border-brand-emerald/30 hover:bg-brand-mint"
              >
                <span className="inline-flex w-fit rounded-full bg-brand-mint px-3 py-1 text-xs font-semibold text-brand-emerald group-hover:bg-white">
                  {post.category}
                </span>
                <h2 className="mt-4 text-lg font-bold tracking-tight text-brand-slate">
                  {post.title}
                </h2>
                <p className="mt-2 flex-1 text-sm text-slate-600">
                  {post.summary}
                </p>
                <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                  <span>{formatDate(post.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                </div>
                <span className="mt-4 text-sm font-semibold text-brand-emerald">
                  Read article →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <Footer />
    </>
  )
}

export default Blog
