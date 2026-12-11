// Public, static routes for the site. Feeds a future sitemap (no sitemap.xml is
// generated yet) and is the single source of truth for these pages' document
// titles. Private/authenticated pages are deliberately left out.
export const ROUTES = [
  { path: '/', title: 'Find jobs in Nigeria', changefreq: 'daily', priority: 1.0 },
  { path: '/jobs', title: 'Browse jobs', changefreq: 'daily', priority: 0.9 },
  { path: '/about', title: 'About us', changefreq: 'monthly', priority: 0.5 },
  { path: '/services', title: 'Services', changefreq: 'monthly', priority: 0.7 },
  { path: '/services/cv-writing', title: 'CV Writing', changefreq: 'monthly', priority: 0.6 },
  { path: '/services/job-search', title: 'Job Search Assistance', changefreq: 'monthly', priority: 0.6 },
  { path: '/services/career-training', title: 'Career Training', changefreq: 'monthly', priority: 0.6 },
  { path: '/contact', title: 'Contact us', changefreq: 'monthly', priority: 0.6 },
  { path: '/help-center', title: 'Help center', changefreq: 'monthly', priority: 0.5 },
  { path: '/blog', title: 'Blog', changefreq: 'weekly', priority: 0.6 },
  { path: '/employers', title: 'Employers', changefreq: 'monthly', priority: 0.7 },
  { path: '/career-advice', title: 'Career advice', changefreq: 'weekly', priority: 0.6 },
]

// Looks up the document title for a public route so pages and the future
// sitemap share one source of truth. Returns undefined for unknown paths.
export function routeTitle(path) {
  return ROUTES.find((route) => route.path === path)?.title
}
