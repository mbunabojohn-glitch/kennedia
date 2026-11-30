import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createAlert, deleteAlert, updateAlert } from '../lib/alerts.js'
import { ALERTS_QUERY_KEY } from './useAlerts.js'

function useInvalidateAlerts() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ALERTS_QUERY_KEY })
}

export function useCreateAlert() {
  const invalidate = useInvalidateAlerts()
  return useMutation({
    mutationFn: (payload) => createAlert(payload),
    onSuccess: invalidate,
  })
}

export function useUpdateAlert() {
  const invalidate = useInvalidateAlerts()
  return useMutation({
    mutationFn: ({ id, payload }) => updateAlert(id, payload),
    onSuccess: invalidate,
  })
}

export function useDeleteAlert() {
  const invalidate = useInvalidateAlerts()
  return useMutation({
    mutationFn: (id) => deleteAlert(id),
    onSuccess: invalidate,
  })
}
