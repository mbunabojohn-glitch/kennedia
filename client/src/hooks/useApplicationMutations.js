import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  startApplication,
  submitApplication,
  updateApplicationStatus,
} from '../lib/applications.js'

// POST /api/applications/start - the returned attempt is kept in page state,
// so nothing needs to be invalidated here.
export function useStartApplication() {
  return useMutation({
    mutationFn: (jobId) => startApplication(jobId),
  })
}

// POST /api/applications/submit - refreshes the seeker's own applications and
// any applicant tables so a new row shows up straight away.
export function useSubmitApplication() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => submitApplication(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
    },
  })
}

// PATCH /api/applications/:id/status - refreshes the applicant table.
export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }) => updateApplicationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
    },
  })
}
