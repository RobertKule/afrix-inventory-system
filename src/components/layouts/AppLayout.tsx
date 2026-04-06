'use client'

import { useState, useEffect, createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'
import { AdminSidebar, SidebarProvider, TopBar } from './AdminSidebar'

interface AppUser {
  id: string
  name: string
  email: string
  role: string
  status: string
}

const UserContext = createContext<AppUser | null>(null)
export const useAppUser = () => useContext(UserContext)

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/user/me')
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(data => setUser(data.user ?? data))
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false))
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#0F2D55]/20 border-t-[#0F2D55] animate-spin" />
          <p className="text-slate-500 text-sm font-medium">Chargement…</p>
        </div>
      </div>
    )
  }

  return (
    <UserContext.Provider value={user}>
      <SidebarProvider>
        <div className="flex h-screen overflow-hidden bg-slate-50">
          <AdminSidebar user={user} />
          <div className="flex-1 flex flex-col overflow-hidden">
            <TopBar user={user} />
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </div>
        </div>
      </SidebarProvider>
    </UserContext.Provider>
  )
}
