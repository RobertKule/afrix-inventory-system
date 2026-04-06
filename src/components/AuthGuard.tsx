'use client'

import { useEffect, useState, createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'

interface AuthUser {
  id: string; name: string; email: string; role: string; status: string
  phone?: string; gender: string; qrCode: string; createdAt: string
}

const AuthContext = createContext<{ user: AuthUser | null; isLoading: boolean; logout: () => void }>({
  user: null, isLoading: true, logout: () => {}
})

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/user/me')
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(data => setUser(data?.user ?? data))
      .catch(() => router.push('/login'))
      .finally(() => setIsLoading(false))
  }, [router])

  const logout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }) } catch {}
    setUser(null)
    router.push('/login')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 rounded-full border-4 border-[#0F2D55]/20 border-t-[#0F2D55] animate-spin" />
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
