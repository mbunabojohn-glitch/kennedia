import { create } from 'zustand'

export const JOB_TYPE_OPTIONS = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Contract' },
  { value: 'remote', label: 'Remote' },
  { value: 'internship', label: 'Internship' },
]

export const CATEGORY_OPTIONS = [
  'Technology',
  'Healthcare',
  'Finance',
  'Engineering',
  'Marketing',
  'Education',
  'Sales',
  'Hospitality',
  'Oil & Gas',
  'HR',
]

// Every filter the /jobs page can send to GET /api/jobs.
export const DEFAULT_FILTERS = {
  keyword: '',
  location: '',
  category: '',
  jobType: '',
  page: 1,
}

export const useJobFilters = create((set) => ({
  ...DEFAULT_FILTERS,

  // Changing a filter always resets pagination.
  setFilter: (name, value) =>
    set((state) => (state[name] === value ? state : { [name]: value, page: 1 })),

  setPage: (page) => set((state) => (state.page === page ? state : { page })),

  reset: () => set(DEFAULT_FILTERS),
}))
