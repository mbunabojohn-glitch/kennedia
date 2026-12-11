// Maps a job category to its Fluent Emoji Flat icon in public/icons.
// Categories without a match fall back to the briefcase, so a job always has
// an icon even when the category is unknown.
export const CATEGORY_ICONS = {
  Technology: 'desktop-computer',
  Finance: 'bank',
  Healthcare: 'hospital',
  Marketing: 'chart-increasing',
  'Oil & Gas': 'fuel-pump',
  HR: 'busts-in-silhouette',
  Engineering: 'building-construction',
  Education: 'graduation-cap',
  Sales: 'shopping-bags',
  Hospitality: 'hotel',
}

export const DEFAULT_CATEGORY_ICON = 'briefcase'

export function categoryIconSrc(category) {
  const name = CATEGORY_ICONS[category] ?? DEFAULT_CATEGORY_ICON
  return `/icons/${name}.svg`
}
