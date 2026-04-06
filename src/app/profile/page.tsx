'use client'

import { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import { Navbar } from '@/components/Navbar'
import {
  QrCode, Download, Clock, Package, CheckCircle2,
  LogIn, LogOut, Coffee, Activity, User
} from 'lucide-react'

interface ApiUser {
  id: string; name: string; email: string; role: string
  status: string; phone?: string; gender: string
  qrCode: string; createdAt: string
}
interface Attendance {
  id: string; type: 'ENTRY' | 'EXIT' | 'BREAK_START' | 'BREAK_END'; timestamp: string; location?: string
}
interface Loan {
  id: string; startedAt: string; expectedReturnAt: string
  equipment: { id: string; name: string; serialNumber: string }
}

const MAX_LOANS = 3

const typeConfig = {
  ENTRY:       { label: 'Entrée',     color: '#0F2D55', bg: 'rgba(15,45,85,0.1)',    Icon: LogIn },
  EXIT:        { label: 'Sortie',     color: '#dc2626', bg: 'rgba(220,38,38,0.1)',    Icon: LogOut },
  BREAK_START: { label: 'Pause',      color: '#d97706', bg: 'rgba(217,119,6,0.1)',    Icon: Coffee },
  BREAK_END:   { label: 'Fin pause',  color: '#0F2D55', bg: 'rgba(15,45,85,0.05)',   Icon: Activity },
}

export default function ProfilePage() {
  const [user, setUser] = useState<ApiUser | null>(null)
  const [qrImage, setQrImage] = useState('')
  const [attendances, setAttendances] = useState<Attendance[]>([])
  const [loans, setLoans] = useState<Loan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch('/api/user/me').then(r => r.ok ? r.json() : null),
      fetch('/api/user/attendance').then(r => r.ok ? r.json() : null),
      fetch('/api/user/loans').then(r => r.ok ? r.json() : null),
    ]).then(([meData, attData, loanData]) => {
      const u = meData?.user ?? meData
      setUser(u)
      setAttendances(attData?.attendances ?? [])
      setLoans(loanData?.loans ?? [])
      if (u?.qrCode) {
        QRCode.toDataURL(u.qrCode, {
          width: 280, margin: 2,
          color: { dark: '#0F2D55', light: '#FFFFFF' }
        }).then(setQrImage).catch(() => {})
      }
    }).finally(() => setLoading(false))
  }, [])

  const downloadQR = () => {
    if (!qrImage) return
    const a = document.createElement('a')
    a.download = `qrcode-${user?.name ?? 'user'}.png`
    a.href = qrImage
    a.click()
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="w-10 h-10 rounded-full border-4 border-[#0F2D55]/20 border-t-[#0F2D55] animate-spin" />
    </div>
  )

  const activeLoans = loans.filter(l => !!(l.startedAt && !('returnedAt' in l)))
  const usedSlots = activeLoans.length
  const loanPct = Math.round((usedSlots / MAX_LOANS) * 100)

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header Card */}
        <div className="bento-card p-6 mb-6 flex flex-col sm:flex-row items-center gap-6 shadow-2xl shadow-[#0F2D55]/10" style={{ backgroundColor: '#0F2D55' }}>
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold text-white flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.15)' }}>
            {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
          </div>
          <div className="text-center sm:text-left flex-1">
            <h1 className="font-display text-2xl font-bold text-white">{user?.name}</h1>
            <p className="text-white/60 text-sm">{user?.email}</p>
            <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white/10 text-white/80">{user?.role}</span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${user?.status === 'ACTIVE' ? 'bg-white/20 text-white' : 'bg-amber-400/20 text-amber-300'}`}>
                {user?.status}
              </span>
            </div>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-white/40 text-xs mb-1">Membre depuis</p>
            <p className="text-white font-semibold text-sm">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '—'}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left: QR + Loans */}
          <div className="lg:col-span-2 space-y-4">
            {/* QR Code */}
            <div className="bento-card p-6 text-center">
              <div className="flex items-center justify-center gap-2 mb-4">
                <QrCode className="h-4 w-4 text-[#0F2D55]" />
                <h2 className="font-display font-semibold text-slate-700">Mon QR Code</h2>
              </div>
              {qrImage ? (
                <>
                  <div className="inline-block p-3 bg-white rounded-2xl shadow-md border border-slate-100 mb-4">
                    <img src={qrImage} alt="QR Code" className="w-48 h-48 rounded-lg" />
                  </div>
                  <p className="text-xs text-slate-400 font-mono break-all mb-4 px-2">{user?.qrCode}</p>
                  <button onClick={downloadQR}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:brightness-110 active:scale-95 shadow-lg shadow-slate-900/10"
                    style={{ backgroundColor: '#0F2D55' }}>
                    <Download className="h-4 w-4" /> Télécharger
                  </button>
                </>
              ) : (
                <div className="w-48 h-48 mx-auto bg-slate-100 rounded-2xl shimmer" />
              )}
            </div>

            {/* Loans Counter */}
            <div className="bento-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-slate-400" />
                  <h3 className="font-semibold text-slate-700 text-sm">Prêts actifs</h3>
                </div>
                <span className="font-display text-xl font-bold" style={{ color: usedSlots >= MAX_LOANS ? '#dc2626' : '#0F2D55' }}>
                  {usedSlots}/{MAX_LOANS}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${loanPct}%`, background: usedSlots >= MAX_LOANS ? '#dc2626' : '#0F2D55' }} />
              </div>
              <p className="text-xs text-slate-400 mt-2">
                {usedSlots >= MAX_LOANS ? '⚠️ Limite atteinte — retournez un équipement' : `${MAX_LOANS - usedSlots} slot(s) disponible(s)`}
              </p>
              {activeLoans.length > 0 && (
                <div className="mt-3 space-y-2">
                  {activeLoans.map(loan => (
                    <div key={loan.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50">
                      <div>
                        <p className="text-xs font-semibold text-slate-700">{loan.equipment.name}</p>
                        <p className="text-xs text-slate-400">{loan.equipment.serialNumber}</p>
                      </div>
                      <p className="text-xs text-slate-500">
                        {loan.expectedReturnAt ? new Date(loan.expectedReturnAt).toLocaleDateString('fr-FR') : '—'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Attendance History */}
          <div className="lg:col-span-3">
            <div className="bento-card overflow-hidden h-full">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400" />
                  <h2 className="font-semibold text-slate-700">Historique du jour</h2>
                </div>
                <span className="text-xs text-slate-400">{attendances.length} événement(s)</span>
              </div>
              <div className="divide-y divide-slate-50 max-h-[480px] overflow-y-auto">
                {attendances.length === 0 ? (
                  <div className="py-16 text-center">
                    <CheckCircle2 className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-400 text-sm">Aucun pointage aujourd&apos;hui</p>
                    <p className="text-slate-300 text-xs mt-1">Scannez votre QR Code pour commencer</p>
                  </div>
                ) : attendances.map(att => {
                  const cfg = typeConfig[att.type]
                  return (
                    <div key={att.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: cfg.bg }}>
                        <cfg.Icon className="h-4 w-4" style={{ color: cfg.color }} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-700">{cfg.label}</p>
                        {att.location && <p className="text-xs text-slate-400">{att.location}</p>}
                      </div>
                      <p className="text-xs text-slate-400">
                        {new Date(att.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
