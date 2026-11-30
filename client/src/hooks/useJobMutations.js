import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createJob, deleteJob, updateJob } from '../lib/jobs.js'

// Refreshes every job list (public ['jobs', filters] and ['jobs', 'mine', page])
// and any cached single job (['job', id]) after a write.
function useInvalidateJobs() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['jobs'] })
    queryClient.invalidateQueries({ queryKey: ['job'] })
  }
}

export function useCreateJob() {
  const invalidate = useInvalidateJobs()
  return useMutation({
    mutationFn: (payload) => createJob(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateJob() {
  const invalidate = useInvalidateJobs()
  return useMutation({
    mutationFn: ({ id, payload }) => updateJob(id, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteJob() {
  const invalidate = useInvalidateJobs()
  return useMutation({
    mutationFn: (id) => deleteJob(id),
    onSuccess: invalidate,
  })
}
