const currency = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-CA', { dateStyle: 'medium' })

// A plain calendar date, e.g. "Nov 27, 2026".
export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return dateFormatter.format(date)
}

// 'full-time' -> 'Full-time'
export function formatJobType(jobType = '') {
  return jobType
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('-')
}

export function formatSalary(min, max) {
  if (min && max) return `${currency.format(min)} – ${currency.format(max)}`
  if (min) return `From ${currency.format(min)}`
  if (max) return `Up to ${currency.format(max)}`
  return 'Salary not disclosed'
}

export function formatRelativeTime(value) {
  if (!value) return ''
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) return ''

  const minutes = Math.round((Date.now() - time) / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`

  const days = Math.round(hours / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`

  const months = Math.round(days / 30)
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`

  const years = Math.round(months / 12)
  return `${years} year${years === 1 ? '' : 's'} ago`
}
