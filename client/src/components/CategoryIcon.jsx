import { categoryIconSrc } from '../lib/categoryIcons.js'

// The Fluent Emoji Flat icon for a job category. Purely decorative - the
// company or job name always sits alongside it, so it is hidden from
// assistive tech.
function CategoryIcon({ category, className = 'h-6 w-6' }) {
  return (
    <img
      src={categoryIconSrc(category)}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}

export default CategoryIcon
