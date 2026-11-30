import { useAuthStore } from '../store/authStore.js'
import { useToastStore } from '../store/toastStore.js'

// Shared behaviour for every "Post a job" call to action:
// - signed-out visitors are sent to /login;
// - employers are sent to the new-job form;
// - signed-in job seekers are told to switch accounts instead of navigating.
export function usePostJob() {
  const user = useAuthStore((state) => state.user)
  const showToast = useToastStore((state) => state.show)

  const to = user?.role === 'employer' ? '/dashboard/jobs/new' : '/login'

  const onPostJob = (event) => {
    if (user?.role === 'seeker') {
      event.preventDefault()
      showToast('Switch to an employer account to post jobs')
    }
  }

  return { to, onPostJob }
}
