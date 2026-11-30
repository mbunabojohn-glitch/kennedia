import { create } from 'zustand'

// Holds the signed-in user for the whole app. `null` means signed out.
export const useAuthStore = create((set) => ({
  user: null,
  setUser: (user) => set({ user: user ?? null }),
}))
