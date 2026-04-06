'use client'

import { useState, useEffect } from 'react'
import { AppLayout, useAppUser } from '@/components/layouts/AppLayout'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Users, Package, Clock, AlertTriangle, CheckCircle2, ScanLine,
  QrCode, ArrowRight, TrendingUp, Activity, BarChart3
} from 'lucide-react'

interface DashboardData {
  presentCount: number
  activeLoans: Array<{
    id: string
    user: { id: string; name: string; email: string }
    equipment: { id: string; name: string; serialNumber: string }
    startedAt: string
    expectedReturnAt: string
  }>
  overdueLoans: Array<{
    id: string
    user: { id: string; name: string; email: string }
    equipment: { id: string; name: string; serialNumber: string }
    expectedReturnAt: string
  }>
  stats: {
    totalUsers: number
    activeUsers: number
    totalEquipments: number
    availableEquipments: number
    busyEquipments: number
    totalLoans: number
    activeLoans: number
    overdueLoans: number
  }
}

function DashboardContent() {
  const user = useAppUser()
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user && (user.role === 'ETUDIANT' || user.role === 'STAGIAIRE')) {
      router.push('/profile')
      return
    }

    fetch('/api/dashboard')
      .then(r => r.ok ? r.json() : Promise.reject('Erreur'))
      .then(d => setData(d.data))
      .catch(() => setError('Impossible de charger les données'))
      .finally(() => setLoading(false))
  }, [user, router])

  const quickActions = [
    { href: '/scan/attendance', label: 'Scanner Présence', icon: ScanLine },
    { href: '/scan/equipment', label: 'Scanner Équipement', icon: QrCode },
    ...(user?.role === 'ADMIN' ? [
      { href: '/admin/users', label: 'Gérer Utilisateurs', icon: Users },
      { href: '/admin/inventory', label: 'Inventaire', icon: Package },
    ] : []),
  ]

  if (loading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8 mt-24">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bento-card p-6 h-48 shimmer" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-6 px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-lg" style={{ backgroundColor: '#0F2D55' }}>
            Actualiser
          </button>
        </div>
      </div>
    )
  }

  const stats = data?.stats
  const overdueCount = data?.overdueLoans.length ?? 0

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pt-24 animate-fade-in relative z-10">
      {/* Header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0F2D55] tracking-tight">
            Bonjour, {user?.name?.split(' ')[0] ?? 'Admin'}
          </h1>
          <p className="text-slate-500 text-sm mt-1 font-medium flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F2D55]/30"></span>
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Bento Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8 group/main">
        {/* Today's Focus - Large Card */}
        <div className="md:col-span-2 lg:col-span-2 bento-card p-10 bg-[#0F2D55] text-white overflow-hidden relative shadow-2xl shadow-[#0F2D55]/10">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-white/50 text-[10px] font-bold uppercase tracking-widest mb-6">
              <Activity className="h-3 w-3" /> En ce moment
            </div>
            <h2 className="text-6xl font-black mb-3">{data?.presentCount ?? 0}</h2>
            <p className="text-xl font-medium text-white/70">Membres sur site</p>
            <div className="mt-10 flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-white/10 text-[10px] font-bold border border-white/5 backdrop-blur-sm">Live Monitoring</span>
            </div>
          </div>
          <Activity className="absolute -right-4 -bottom-4 h-56 w-56 text-white/5" />
        </div>

        {/* Equipment Status Card */}
        <div className="bento-card p-8 flex flex-col justify-between border border-slate-100 h-full">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-6">
              <Package className="h-6 w-6 text-[#0F2D55]" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-3">Disponible</p>
            <h2 className="text-4xl font-bold text-[#0F2D55] leading-none mb-2">{stats?.availableEquipments ?? 0}</h2>
            <p className="text-xs text-slate-400 font-medium">Equipements prêts au prêt</p>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-50 grid grid-cols-1 gap-2">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tighter">
              <span className="text-slate-400">Total</span>
              <span className="text-slate-900">{stats?.totalEquipments ?? 0}</span>
            </div>
          </div>
        </div>

        {/* Alerts Card */}
        <div className={`bento-card p-8 flex flex-col justify-between transition-all border ${overdueCount > 0 ? 'bg-red-50/50 border-red-100 shadow-xl shadow-red-900/5' : 'bg-slate-50/5/50 border-slate-100'}`}>
          <div>
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${overdueCount > 0 ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'bg-white text-[#0F2D55] border border-slate-100'}`}>
              <AlertTriangle className="h-6 w-6" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-3">Retards</p>
            <h2 className={`text-4xl font-bold leading-none mb-2 ${overdueCount > 0 ? 'text-red-600' : 'text-[#0F2D55]'}`}>{overdueCount}</h2>
            <p className="text-xs text-slate-400 font-medium">{overdueCount > 0 ? 'Action prioritaire' : 'Tout est régularisé ✓'}</p>
          </div>
          {overdueCount > 0 && (
            <Link href="#retards" className="mt-6 text-xs font-bold text-red-600 group flex items-center gap-1">
              Détails <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>
      </div>

      {/* Secondary Actions Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        {/* Quick Actions sidebar-style grid */}
        <div className="lg:col-span-1 bento-card p-8 border border-slate-100">
          <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">Navigation Rapide</h2>
          <nav className="flex flex-col gap-4">
            {quickActions.map((action, idx) => (
              <Link key={idx} href={action.href} className="flex items-center gap-4 group p-1 transition-all">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-[#0F2D55] group-hover:text-white transition-all duration-300">
                  <action.icon className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-[#0F2D55] group-hover:translate-x-1 transition-transform">{action.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Monitoring Central Table */}
        <div className="lg:col-span-3 bento-card overflow-hidden border border-slate-100 flex flex-col">
          <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
            <h3 className="font-bold text-[#0F2D55] text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 opacity-30" /> Prêts actifs
            </h3>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-[#0F2D55] text-[10px] font-bold">{data?.activeLoans.length ?? 0}</span>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[400px]">
             {!data?.activeLoans.length ? (
               <div className="py-24 text-center">
                 <CheckCircle2 className="h-10 w-10 text-slate-200 mx-auto mb-4" />
                 <p className="text-slate-400 font-medium">Tout est en ordre pour l&apos;instant</p>
               </div>
             ) : (
               <table className="w-full text-left border-collapse">
                 <thead className="sticky top-0 bg-white/80 backdrop-blur-md z-10">
                   <tr className="border-b border-slate-50">
                     <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Équipement</th>
                     <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Utilisateur</th>
                     <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Échéance</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                   {data.activeLoans.map(loan => (
                     <tr key={loan.id} className="group hover:bg-slate-50/50 transition-colors">
                       <td className="px-8 py-5">
                         <p className="text-sm font-bold text-[#0F2D55]">{loan.equipment.name}</p>
                         <p className="text-[10px] font-mono text-slate-400">{loan.equipment.serialNumber}</p>
                       </td>
                       <td className="px-8 py-5">
                         <div className="flex items-center gap-2">
                           <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-bold text-[#0F2D55]">
                             {loan.user.name.charAt(0)}
                           </div>
                           <span className="text-xs font-bold text-[#0F2D55]/70">{loan.user.name}</span>
                         </div>
                       </td>
                       <td className="px-8 py-5 text-right">
                         <span className="px-3 py-1 rounded-lg bg-[#0F2D55]/5 text-[#0F2D55] text-xs font-bold font-mono">
                           {loan.expectedReturnAt ? new Date(loan.expectedReturnAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) : '—'}
                         </span>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             )}
          </div>
        </div>
      </div>

      {/* Admin Specific Critical Data */}
      {user?.role === 'ADMIN' && (
        <div id="retards" className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
           {/* Overdue Monitoring */}
           <div className="bento-card p-10 bg-white border-2 border-red-50 flex flex-col">
              <div className="flex items-center gap-3 mb-8">
                 <Clock className="h-5 w-5 text-red-600" />
                 <h3 className="text-xl font-bold text-[#0F2D55]">Suivi des retards</h3>
              </div>
              <div className="space-y-4">
                 {!data?.overdueLoans.length ? (
                   <div className="p-10 text-center rounded-3xl border border-dotted border-slate-200">
                     <p className="text-slate-400 font-medium italic">Aucun retard détecté ✓</p>
                   </div>
                 ) : data.overdueLoans.map(loan => {
                   const days = Math.ceil((Date.now() - new Date(loan.expectedReturnAt).getTime()) / 86400000)
                   return (
                     <div key={loan.id} className="flex items-center justify-between p-5 bg-red-50/30 rounded-3xl border border-red-50 group hover:border-red-200 transition-all">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                             <Package className="h-5 w-5 text-red-600" />
                           </div>
                           <div>
                             <p className="text-sm font-black text-red-700">{loan.equipment.name}</p>
                             <p className="text-xs text-red-600/60 font-bold">{loan.user.name}</p>
                           </div>
                        </div>
                        <span className="text-lg font-black text-red-600">+{days}j</span>
                     </div>
                   )
                 })}
              </div>
           </div>

           {/* Admin Stats Aggregated */}
           <div className="bento-card p-10 bg-[#0F2D55] text-white flex flex-col justify-between overflow-hidden relative">
              <div className="relative z-10">
                 <h4 className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] mb-12">Performance Globale</h4>
                 <div className="grid grid-cols-2 gap-10">
                    <div>
                       <p className="text-5xl font-black mb-2 tracking-tighter">{stats?.totalLoans ?? 0}</p>
                       <p className="text-xs font-bold text-white/50 uppercase tracking-widest">Prêts Historiques</p>
                    </div>
                    <div>
                       <p className="text-5xl font-black mb-2 tracking-tighter">{stats?.totalUsers ?? 0}</p>
                       <p className="text-xs font-bold text-white/50 uppercase tracking-widest">Membres Actifs</p>
                    </div>
                 </div>
              </div>
              <Activity className="absolute -left-10 -bottom-10 h-64 w-64 text-white/5" />
           </div>
        </div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  return (
    <AppLayout>
      <DashboardContent />
    </AppLayout>
  )
}
