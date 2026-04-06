'use client'

import { useState, useEffect } from 'react'
import { AppLayout } from '@/components/layouts/AppLayout'
import { Users, Search, Download, CheckCircle2, XCircle, Clock, ShieldCheck } from 'lucide-react'

type UserStatus = 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
type UserRole = 'ADMIN' | 'STAFF' | 'ETUDIANT' | 'STAGIAIRE'

interface AdminUser {
  id: string; name: string; email: string; role: UserRole; status: UserStatus
  phone?: string; gender: string; createdAt: string; qrCode: string
}

const statusConfig: Record<UserStatus, { label: string; color: string; bg: string }> = {
  ACTIVE: { label: 'Actif', color: '#0F2D55', bg: '#f1f5f9' },
  PENDING: { label: 'En attente', color: '#d97706', bg: '#fef3c7' },
  INACTIVE: { label: 'Inactif', color: '#64748b', bg: '#f1f5f9' },
  SUSPENDED: { label: 'Suspendu', color: '#dc2626', bg: '#fee2e2' },
}

const roleConfig: Record<UserRole, { label: string; color: string }> = {
  ADMIN: { label: 'Admin', color: '#0F2D55' },
  STAFF: { label: 'Staff', color: '#2563eb' },
  ETUDIANT: { label: 'Étudiant', color: '#0F2D55' },
  STAGIAIRE: { label: 'Stagiaire', color: '#d97706' },
}

function AdminUsersContent() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/users').then(r => r.ok ? r.json() : null)
      .then(d => setUsers(d?.users ?? []))
      .finally(() => setLoading(false))
  }, [])

  const updateUser = async (id: string, updates: Partial<{ status: UserStatus; role: UserRole }>) => {
    setUpdating(id)
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (res.ok) {
        const data = await res.json()
        setUsers(prev => prev.map(u => u.id === id ? { ...u, ...data.user } : u))
      }
    } finally {
      setUpdating(null)
    }
  }

  const exportCSV = async () => {
    const res = await fetch('/api/export?type=users')
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'utilisateurs.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    const matchSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    const matchRole = !filterRole || u.role === filterRole
    const matchStatus = !filterStatus || u.status === filterStatus
    return matchSearch && matchRole && matchStatus
  })

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="h-6 w-6 text-[#0F2D55]" /> Gestion des Utilisateurs
          </h1>
          <p className="text-slate-500 text-sm mt-1">{users.length} membre(s) enregistré(s)</p>
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white shadow-lg shadow-slate-900/10 hover:brightness-110 active:scale-95 transition-all"
          style={{ backgroundColor: '#0F2D55' }}>
          <Download className="h-4 w-4" /> Exporter CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un utilisateur..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none" />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-[#059669] outline-none">
          <option value="">Tous les rôles</option>
          <option value="ADMIN">Admin</option>
          <option value="STAFF">Staff</option>
          <option value="ETUDIANT">Étudiant</option>
          <option value="STAGIAIRE">Stagiaire</option>
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-[#0F2D55] outline-none">
          <option value="">Tous les statuts</option>
          <option value="ACTIVE">Actif</option>
          <option value="PENDING">En attente</option>
          <option value="INACTIVE">Inactif</option>
          <option value="SUSPENDED">Suspendu</option>
        </select>
      </div>

      {/* Table */}
      <div className="bento-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-[#0F2D55]/20 border-t-[#059669] rounded-full animate-spin mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">Aucun utilisateur trouvé</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Nom</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Rôle</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Inscrit le</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(user => {
                  const sc = statusConfig[user.status]
                  const rc = roleConfig[user.role]
                  const isUpdating = updating === user.id
                  return (
                    <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white flex-shrink-0"
                            style={{ backgroundColor: '#0F2D55' }}>
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-700">{user.name}</p>
                            <p className="text-xs text-slate-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ color: rc.color, background: rc.color + '15' }}>
                          {rc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="status-badge" style={{ color: sc.color, background: sc.bg }}>
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 hidden md:table-cell">
                        {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {user.status !== 'ACTIVE' && (
                            <button disabled={isUpdating}
                              onClick={() => updateUser(user.id, { status: 'ACTIVE' })}
                              className="p-1.5 rounded-lg text-[#0F2D55] hover:bg-slate-50 transition-colors disabled:opacity-50"
                              title="Activer">
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                          {user.status !== 'SUSPENDED' && user.role !== 'ADMIN' && (
                            <button disabled={isUpdating}
                              onClick={() => updateUser(user.id, { status: 'SUSPENDED' })}
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                              title="Suspendre">
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}
                          {user.status === 'PENDING' && (
                            <span className="p-1.5 text-amber-500" title="En attente">
                              <Clock className="h-4 w-4" />
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default function AdminUsersPage() {
  return <AppLayout><AdminUsersContent /></AppLayout>
}
