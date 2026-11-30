import { create } from 'zustand'

// A single transient message shown at the bottom of the screen.
export const useToastStore = create((set) => ({
  message: '',
  show: (message) => set({ message }),
  clear: () => set({ message: '' }),
}))
