'use client'

import { useState } from 'react'
import { QRScanner } from '@/components/QRScanner'
import { Navbar } from '@/components/Navbar'
import { 
  LogIn, LogOut, Coffee, Activity, CheckCircle2, 
  AlertCircle, RotateCcw, ShieldCheck 
} from 'lucide-react'

type AttendanceType = 'ENTRY' | 'EXIT' | 'BREAK_START' | 'BREAK_END'

const scanModes: { type: AttendanceType; label: string; desc: string; icon: React.ElementType; color: string; bg: string }[] = [
  { type: 'ENTRY',       label: 'Entrée',     desc: 'Arrivée',    icon: LogIn,    color: '#0F2D55', bg: 'rgba(15,45,85,0.08)'   },
  { type: 'EXIT',        label: 'Sortie',     desc: 'Départ',     icon: LogOut,   color: '#0F2D55', bg: 'rgba(15,45,85,0.08)'   },
  { type: 'BREAK_START', label: 'Pause',      desc: 'Début',      icon: Coffee,   color: '#0F2D55', bg: 'rgba(15,45,85,0.08)'   },
  { type: 'BREAK_END',   label: 'Fin Pause',  desc: 'Retour',     icon: Activity, color: '#0F2D55', bg: 'rgba(15,45,85,0.08)'   },
]

export default function AttendanceScanPage() {
  const [selectedType, setSelectedType] = useState<AttendanceType>('ENTRY')
  const [result, setResult] = useState<{ user: { name: string; email: string }; type: string; timestamp: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleScan = async (qrCode: string) => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrCode, attendanceType: selectedType, location: 'Scanner QR' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur pointage')
      setResult(data.attendance)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setResult(null); setError(null) }

  const currentMode = scanModes.find(m => m.type === selectedType)!

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-6">
          <ShieldCheck className="h-12 w-12 text-[#0F2D55]" />
          <h1 className="text-2xl font-bold text-[#0F2D55]">Pointage de Présence</h1>
          <p className="text-slate-500 text-sm mt-1">Scannez le QR Code pour enregistrer la présence</p>
        </div>

        {/* Mode selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {scanModes.map(mode => (
            <button
              key={mode.type}
              onClick={() => setSelectedType(mode.type)}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all ${
                selectedType === mode.type ? 'border-current shadow-sm' : 'border-slate-200 hover:border-slate-300'
              }`}
              style={selectedType === mode.type ? { borderColor: mode.color, background: mode.bg } : {}}
            >
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: mode.bg }}>
                <mode.icon className="h-4 w-4" style={{ color: mode.color }} />
              </div>
              <span className="text-xs font-semibold text-slate-700">{mode.label}</span>
            </button>
          ))}
        </div>

        {/* Result */}
        {result ? (
          <div className="bento-card p-6 text-center animate-scale-in">
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 animate-pulse-glow"
              style={{ background: currentMode.bg }}>
              <CheckCircle2 className="h-8 w-8" style={{ color: currentMode.color }} />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-800 mb-1">Pointage réussi !</h2>
            <p className="text-slate-500 text-sm mb-4">{result.user?.name}</p>
            <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Email</span>
                <span className="font-medium text-slate-700">{result.user?.email}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Type</span>
                <span className="font-semibold px-2 py-0.5 rounded-full text-xs" style={{ background: currentMode.bg, color: currentMode.color }}>
                  {currentMode.label}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Heure</span>
                <span className="font-medium text-slate-700">
                  {new Date(result.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
            <button onClick={reset}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-white transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #0F2D55, #059669)' }}>
              <RotateCcw className="h-4 w-4" /> Scanner suivant
            </button>
          </div>
        ) : (
          <div className="bento-card p-6 space-y-4">
            {error && (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-200">
                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-red-700">Erreur</p>
                  <p className="text-xs text-red-600 mt-0.5">{error}</p>
                </div>
              </div>
            )}
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 mx-auto border-4 border-[#0F2D55]/20 border-t-[#059669] rounded-full animate-spin mb-3" />
                <p className="text-slate-400 text-sm">Enregistrement…</p>
              </div>
            ) : (
              <QRScanner onScanSuccess={handleScan} />
            )}
            <div className="mt-4 p-3 rounded-xl" style={{ background: 'rgba(15,45,85,0.05)' }}>
              <p className="text-xs text-slate-500">
                Mode actif : <span className="font-semibold" style={{ color: currentMode.color }}>{currentMode.label}</span>
                {' '}— Scannez le QR Code de l&apos;utilisateur
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
