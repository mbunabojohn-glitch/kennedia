import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveJob, unsaveJob } from '../lib/savedJobs.js'
import { SAVED_IDS_QUERY_KEY } from './useSavedJobs.js'

// Builds a save/unsave mutation. The bookmark flips instantly by updating the
// ['saved','ids'] cache optimistically; the saved-jobs list is refreshed once
// the request settles.
function useToggleSavedJob(mutationFn, addsId) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onMutate: async (jobId) => {
      await queryClient.cancelQueries({ queryKey: SAVED_IDS_QUERY_KEY })
      const previous = queryClient.getQueryData(SAVED_IDS_QUERY_KEY)
      const ids = previous?.ids ?? []

      queryClient.setQueryData(SAVED_IDS_QUERY_KEY, {
        ids: addsId
          ? [...new Set([...ids, jobId])]
          : ids.filter((id) => id !== jobId),
      })

      return { previous }
    },
    onError: (_error, _jobId, context) => {
      // Roll the optimistic change back on failure.
      if (context?.previous !== undefined) {
        queryClient.setQueryData(SAVED_IDS_QUERY_KEY, context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['saved'] })
    },
  })
}

export function useSaveJob() {
  return useToggleSavedJob((jobId) => saveJob(jobId), true)
}

export function useUnsaveJob() {
  return useToggleSavedJob((jobId) => unsaveJob(jobId), false)
}
