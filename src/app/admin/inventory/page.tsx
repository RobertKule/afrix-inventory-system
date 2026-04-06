'use client'

import { useState, useEffect } from 'react'
import { AppLayout } from '@/components/layouts/AppLayout'
import { Package, Search, Download, Plus, X } from 'lucide-react'

type EquipmentStatus = 'AVAILABLE' | 'BUSY' | 'BROKEN' | 'MAINTENANCE'

interface Equipment {
  id: string; name: string; serialNumber: string; status: EquipmentStatus
  photoUrl?: string; qrCode: string; createdAt: string
}

const statusConfig: Record<EquipmentStatus, { label: string; color: string; bg: string }> = {
  AVAILABLE:   { label: 'Disponible',   color: '#0F2D55', bg: '#f1f5f9' },
  BUSY:        { label: 'En prêt',      color: '#2563eb', bg: '#dbeafe' },
  BROKEN:      { label: 'Hors service', color: '#dc2626', bg: '#fee2e2' },
  MAINTENANCE: { label: 'Maintenance',  color: '#d97706', bg: '#fef3c7' },
}

function AddEquipmentModal({ onClose, onCreated }: { onClose: () => void; onCreated: (eq: Equipment) => void }) {
  const [name, setName] = useState('')
  const [serial, setSerial] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/inventory/equipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, serialNumber: serial }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur')
      onCreated(data.equipment)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-bold text-lg text-slate-800">Ajouter un équipement</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1.5">Nom</label>
            <input value={name} onChange={e => setName(e.target.value)} required
              placeholder="Ex: MacBook Pro 14"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-600 mb-1.5">Numéro de série</label>
            <input value={serial} onChange={e => setSerial(e.target.value)} required
              placeholder="Ex: SN-2024-001"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none" />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full py-4 rounded-xl font-bold text-white transition-all hover:brightness-110 active:scale-95 shadow-lg shadow-slate-900/10 disabled:opacity-60"
            style={{ backgroundColor: '#0F2D55' }}>
            {loading ? 'Création…' : 'Créer l\'équipement'}
          </button>
        </form>
      </div>
    </div>
  )
}

function AdminInventoryContent() {
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)

  useEffect(() => {
    fetch('/api/inventory/equipments').then(r => r.ok ? r.json() : null)
      .then(d => setEquipment(d?.equipments ?? []))
      .finally(() => setLoading(false))
  }, [])

  const exportCSV = async () => {
    const res = await fetch('/api/export?type=inventory')
    if (!res.ok) return
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'inventaire.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = equipment.filter(eq => {
    const q = search.toLowerCase()
    const matchSearch = !q || eq.name.toLowerCase().includes(q) || eq.serialNumber.toLowerCase().includes(q)
    const matchStatus = !filterStatus || eq.status === filterStatus
    return matchSearch && matchStatus
  })

  const counts = Object.keys(statusConfig).reduce((acc, key) => {
    acc[key as EquipmentStatus] = equipment.filter(e => e.status === key).length
    return acc
  }, {} as Record<EquipmentStatus, number>)

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {showAddModal && (
        <AddEquipmentModal
          onClose={() => setShowAddModal(false)}
          onCreated={eq => setEquipment(prev => [eq, ...prev])}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Package className="h-6 w-6 text-[#0F2D55]" /> Inventaire
          </h1>
          <p className="text-slate-500 text-sm mt-1">{equipment.length} équipement(s) enregistré(s)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-[#0F2D55] border-2 border-slate-200 hover:bg-slate-50 transition-all">
            <Download className="h-4 w-4" /> CSV
          </button>
          <button onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white shadow-lg shadow-slate-900/10 hover:brightness-110 active:scale-95 transition-all"
            style={{ backgroundColor: '#0F2D55' }}>
            <Plus className="h-4 w-4" /> Ajouter
          </button>
        </div>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {(Object.entries(statusConfig) as [EquipmentStatus, typeof statusConfig[EquipmentStatus]][]).map(([key, cfg]) => (
          <button key={key} onClick={() => setFilterStatus(filterStatus === key ? '' : key)}
            className={`bento-card p-3 text-left transition-all ${filterStatus === key ? 'ring-2' : ''}`}
            style={filterStatus === key ? { boxShadow: `0 0 0 2px ${cfg.color}` } : {}}>
            <p className="font-display text-xl font-bold" style={{ color: cfg.color }}>{counts[key]}</p>
            <p className="text-xs text-slate-500 mt-0.5">{cfg.label}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un équipement..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 outline-none" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-700 focus:border-[#059669] outline-none">
          <option value="">Tous les statuts</option>
          {Object.entries(statusConfig).map(([key, cfg]) => (
            <option key={key} value={key}>{cfg.label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bento-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 border-4 border-[#0F2D55]/20 border-t-[#059669] rounded-full animate-spin mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="h-10 w-10 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400">Aucun équipement trouvé</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Équipement</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">N° Série</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Statut</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Ajouté le</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(eq => {
                  const sc = statusConfig[eq.status]
                  return (
                    <tr key={eq.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: sc.bg }}>
                            <Package className="h-4 w-4" style={{ color: sc.color }} />
                          </div>
                          <p className="font-semibold text-slate-700">{eq.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500 text-xs">{eq.serialNumber}</td>
                      <td className="px-4 py-3">
                        <span className="status-badge" style={{ color: sc.color, background: sc.bg }}>{sc.label}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 hidden md:table-cell">
                        {new Date(eq.createdAt).toLocaleDateString('fr-FR')}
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

export default function AdminInventoryPage() {
  return <AppLayout><AdminInventoryContent /></AppLayout>
}
