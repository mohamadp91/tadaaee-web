import { createStore } from 'zustand/vanilla'

import type { Role } from '@/config/permissions'

export interface AdminProfile {
  readonly email: string
  readonly displayName: string
  readonly role: Role
}

export interface AdminState {
  readonly profile: AdminProfile
  readonly ui: { readonly menuOpen: boolean }
  readonly setProfile: (profile: AdminProfile) => void
  readonly setMenuOpen: (open: boolean) => void
}

/** Created once per request in AdminStoreProvider, never a module singleton (contract 13.8). */
export function createAdminStore(profile: AdminProfile) {
  return createStore<AdminState>()((set) => ({
    profile,
    ui: { menuOpen: false },
    setProfile: (next) => set({ profile: next }),
    setMenuOpen: (open) => set((state) => ({ ui: { ...state.ui, menuOpen: open } })),
  }))
}

export type AdminStore = ReturnType<typeof createAdminStore>
