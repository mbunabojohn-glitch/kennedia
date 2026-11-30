import { Link, useParams } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { getBlogPost } from '../data/blog.js'
import { formatDate } from '../lib/format.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

function BlogPost() {
  const { slug } = useParams()
  const post = getBlogPost(slug)

  usePageTitle(post ? post.title : 'Article not found')

  if (!post) {
    return (
      <>
        <PageHeader
          title="Article not found"
          description="We could not find that article. It may have been moved or renamed."
        />
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex rounded-full bg-brand-maple px-7 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-brand-maple/90"
          >
            Back to blog
          </Link>
        </section>
        <Footer />
      </>
    )
  }

  return (
    <>
      <PageHeader title={post.title}>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-600">
          <span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-emerald">
            {post.category}
          </span>
          <span>{formatDate(post.date)}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readTime}</span>
        </div>
      </PageHeader>

      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        {post.paragraphs.map((paragraph, index) => (
          <p
            key={index}
            className="mt-6 text-base leading-relaxed text-slate-600 first:mt-0"
          >
            {paragraph}
          </p>
        ))}

        <div className="mt-12 border-t border-slate-200 pt-8">
          <Link
            to="/blog"
            className="text-sm font-semibold text-brand-emerald transition-colors hover:text-brand-emerald/70"
          >
            ← Back to all articles
          </Link>
        </div>
      </article>

      <Footer />
    </>
  )
}

export default BlogPost
