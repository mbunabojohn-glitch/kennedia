import { useReveal } from '../hooks/useReveal.js'

// Wraps its children in a subtle fade + 24px slide-up that plays once, the
// first time the element scrolls into view. `delay` (in milliseconds) staggers
// a group of Reveal siblings.
//
// Only opacity and transform change, so the layout never shifts. Pass `as` to
// render a different element (for example "li" or "figure") so the wrapper can
// replace an existing element without breaking the document structure.
function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const { ref, isVisible, isInstant } = useReveal()

  const classes = [
    'reveal',
    isVisible && 'is-visible',
    isInstant && 'reveal--instant',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag
      ref={ref}
      className={classes}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  )
}

export default Reveal
