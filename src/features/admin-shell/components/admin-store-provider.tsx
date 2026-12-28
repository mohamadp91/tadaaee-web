'use client'

import { createContext, use, useEffect, useState, type ReactNode } from 'react'
import { useStore } from 'zustand'

import {
  createAdminStore,
  type AdminProfile,
  type AdminState,
  type AdminStore,
} from '@/stores/admin-store'

const AdminStoreContext = createContext<AdminStore | null>(null)

/** One store per request, hydrated from the server's session (contract 13.8). */
export function AdminStoreProvider({
  profile,
  children,
}: {
  readonly profile: AdminProfile
  readonly children: ReactNode
}) {
  const [store] = useState(() => createAdminStore(profile))

  // After router.refresh() the server sends a fresh profile (for example a new display name).
  const { email, displayName, role } = profile
  useEffect(() => {
    store.getState().setProfile({ email, displayName, role })
  }, [store, email, displayName, role])

  return <AdminStoreContext value={store}>{children}</AdminStoreContext>
}

export function useAdminStore<T>(selector: (state: AdminState) => T): T {
  const store = use(AdminStoreContext)
  if (store === null) throw new Error('useAdminStore must be used inside AdminStoreProvider')
  return useStore(store, selector)
}
