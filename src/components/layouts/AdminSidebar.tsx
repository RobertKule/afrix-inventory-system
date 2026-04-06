'use client'

import { useState, useEffect, createContext, useContext } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Users,
  Package,
  QrCode,
  User,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ScanLine,
  ChevronRight,
  Bell,
} from 'lucide-react'

interface SidebarUser {
  id: string
  name: string
  email: string
  role: string
  status: string
}

interface SidebarContextValue {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

const SidebarContext = createContext<SidebarContextValue>({
  isOpen: false,
  toggle: () => {},
  close: () => {},
})

export function useSidebar() {
  return useContext(SidebarContext)
}

const adminNav = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Utilisateurs', icon: Users },
  { href: '/admin/inventory', label: 'Inventaire', icon: Package },
  { href: '/scan/attendance', label: 'Scanner Présence', icon: ScanLine },
  { href: '/scan/equipment', label: 'Scanner Équipements', icon: QrCode },
  { href: '/profile', label: 'Mon Profil', icon: User },
]

const staffNav = [
  { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/scan/attendance', label: 'Scanner Présence', icon: ScanLine },
  { href: '/scan/equipment', label: 'Scanner Équipements', icon: QrCode },
  { href: '/profile', label: 'Mon Profil', icon: User },
]

export function AdminSidebar({ user }: { user: SidebarUser | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const { isOpen, close } = useSidebar()

  const navItems = user?.role === 'ADMIN' ? adminNav : staffNav

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {}
    router.push('/login')
  }

  const NavLink = ({ href, label, icon: Icon }: typeof navItems[0]) => {
    const isActive = pathname === href || pathname.startsWith(href + '/')
    return (
      <Link
        href={href}
        onClick={close}
        className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
          isActive 
            ? 'bg-[#0F2D55] text-white shadow-lg shadow-slate-900/10' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
        }`}
      >
        <Icon className={`h-4 w-4 flex-shrink-0 transition-transform group-hover:scale-110 ${isActive ? 'text-[#0F2D55]' : ''}`} />
        <span className="truncate">{label}</span>
        {isActive && <ChevronRight className="ml-auto h-3.5 w-3.5 text-[#0F2D55] flex-shrink-0" />}
      </Link>
    )
  }

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={close}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 ease-in-out
          lg:translate-x-0 lg:static lg:z-auto
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: 'linear-gradient(180deg, #0F2D55 0%, #0d2649 60%, #0a1e3a 100%)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-2.5" onClick={close}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br from-emerald-400 to-sky-400 shadow-lg">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-white font-display font-bold text-sm leading-none">Afrix Global</p>
              <p className="text-white/40 text-xs mt-0.5">
                {user?.role === 'ADMIN' ? 'Administration' : 'Staff'}
              </p>
            </div>
          </Link>
          <button onClick={close} className="lg:hidden text-white/60 hover:text-white p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <p className="px-4 text-white/30 text-[10px] uppercase tracking-widest font-semibold mb-2">
            Navigation
          </p>
          {navItems.map((item) => (
            <NavLink key={item.href} {...item} />
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-sky-400 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm font-bold">
                {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name ?? 'Utilisateur'}</p>
              <p className="text-white/40 text-xs truncate">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-white/40 hover:text-red-400 transition-colors p-1"
              title="Déconnexion"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <SidebarContext.Provider value={{ isOpen, toggle: () => setIsOpen(v => !v), close: () => setIsOpen(false) }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function TopBar({ user }: { user: SidebarUser | null }) {
  const { toggle } = useSidebar()

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 flex items-center px-4 gap-4 shadow-sm">
      <button
        onClick={toggle}
        className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1" />

      {/* Notifications */}
      <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors">
        <Bell className="h-5 w-5" />
        <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500" />
      </button>

      {/* User */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0F2D55] to-[#059669] flex items-center justify-center">
          <span className="text-white text-xs font-bold">
            {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
          </span>
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-slate-800 leading-none">{user?.name ?? '...'}</p>
          <p className="text-xs text-slate-400 mt-0.5">{user?.role}</p>
        </div>
      </div>
    </header>
  )
}
