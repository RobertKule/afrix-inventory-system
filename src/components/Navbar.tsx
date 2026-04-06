'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ShieldCheck, ChevronDown, Menu, X } from 'lucide-react'

interface NavUser {
  id: string; name: string; email: string; role: string; status: string
}

export function Navbar() {
  const [user, setUser] = useState<NavUser | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/user/me')
      .then(r => r.ok ? r.json() : null)
      .then(data => setUser(data?.user ?? data))
      .catch(() => {})
  }, [])

  const guestLinks = [
    { label: 'Solutions', href: '#solutions' },
    { label: 'Plateforme', href: '#' },
    { label: 'Ressources', href: '#' },
    { label: 'Tarification', href: '#' },
  ]

  const userLinks = [
    { label: 'Tableau de bord', href: '/dashboard' },
    { label: 'Équipements', href: '/dashboard/inventory' },
    { label: 'Présences', href: '/dashboard/attendance' },
    { label: 'Rapports', href: '/dashboard/reports' },
  ]

  const currentLinks = user ? userLinks : guestLinks

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-[#0F2D55] flex items-center justify-center transition-transform group-hover:scale-105">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-[#0F2D55] text-lg tracking-tight">Afrix Global</span>
          </Link>

          {/* Desktop Nav Links (Centered) */}
          <div className="hidden lg:flex items-center justify-center gap-8">
            {currentLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-slate-600 hover:text-[#0F2D55] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 group"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[#0F2D55] font-bold text-xs ring-1 ring-slate-200 group-hover:ring-[#0F2D55]/30 transition-all">
                    {user.name.charAt(0)}
                  </div>
                </Link>
                <Link
                  href={user.role === 'ADMIN' || user.role === 'STAFF' ? '/dashboard' : '/profile'}
                  className="px-5 py-2 rounded-lg text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 shadow-sm"
                  style={{ backgroundColor: '#0F2D55' }}
                >
                  Dashboard
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-[#0F2D55] transition-colors">
                  Connexion
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2 rounded-lg text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 shadow-lg shadow-slate-900/10"
                  style={{ backgroundColor: '#0F2D55' }}
                >
                  Démarrer
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-100 py-6 px-4 space-y-4 animate-fade-in">
          {currentLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="block py-2 text-base font-bold text-slate-700 hover:text-[#0F2D55]"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-6 flex flex-col gap-3 border-t border-slate-50">
            {user ? (
              <Link
                href="/dashboard"
                className="w-full py-4 text-center rounded-2xl font-bold text-white"
                style={{ backgroundColor: '#0F2D55' }}
              >
                Accéder au Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="w-full py-4 text-center rounded-2xl font-bold text-slate-700 bg-slate-50">
                  Connexion
                </Link>
                <Link
                  href="/register"
                  className="w-full py-4 text-center rounded-2xl font-bold text-white shadow-lg shadow-slate-900/10"
                  style={{ backgroundColor: '#0F2D55' }}
                >
                  Démarrer gratuitement
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
