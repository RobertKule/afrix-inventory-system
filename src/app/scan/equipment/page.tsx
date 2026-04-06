'use client'

import { useState } from 'react'
import { QRScanner } from '@/components/QRScanner'
import { Navbar } from '@/components/Navbar'
import {
  Package, Users, CheckCircle2, AlertCircle, RotateCcw,
  ArrowDownToLine, ArrowUpFromLine, AlertTriangle
} from 'lucide-react'

type ScanMode = 'loan' | 'return'
type ScanStep = 'equipment' | 'user'

const MAX_LOANS = 3

export default function EquipmentScanPage() {
  const [scanMode, setScanMode] = useState<ScanMode>('loan')
  const [step, setStep] = useState<ScanStep>('equipment')
  const [equipmentQr, setEquipmentQr] = useState('')
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loanLimitError, setLoanLimitError] = useState(false)

  const reset = () => {
    setResult(null); setError(null); setEquipmentQr(''); setStep('equipment'); setLoanLimitError(false)
  }

  const handleEquipmentScan = async (qr: string) => {
    setEquipmentQr(qr)
    if (scanMode === 'return') {
      // Immediately process return
      await processReturn(qr)
    } else {
      setStep('user')
    }
  }

  const handleUserScan = async (userQr: string) => {
    await processLoan(equipmentQr, userQr)
  }

  const processLoan = async (eqQr: string, userQr: string) => {
    try {
      setLoading(true); setError(null); setLoanLimitError(false)
      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ equipmentQrCode: eqQr, userQrCode: userQr }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (data.error?.includes('3') || data.error?.toLowerCase().includes('limite')) {
          setLoanLimitError(true)
        }
        throw new Error(data.error || 'Erreur lors du prêt')
      }
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const processReturn = async (eqQr: string) => {
    try {
      setLoading(true); setError(null)
      const res = await fetch('/api/loans', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ equipmentQrCode: eqQr }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Erreur retour')
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-[#0F2D55]">Gestion des Prêts</h1>
          <p className="text-slate-500 text-sm mt-1">Prêt ou retour d&apos;équipement par scan QR</p>
        </div>

        {/* Mode selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {([
            { key: 'loan', label: 'Prêt d\'équipement', icon: ArrowDownToLine, color: '#0F2D55', bg: 'rgba(15,45,85,0.08)' },
            { key: 'return', label: 'Retour d\'équipement', icon: ArrowUpFromLine, color: '#059669', bg: 'rgba(5,150,105,0.1)' },
          ] as const).map(m => (
            <button key={m.key} onClick={() => { setScanMode(m.key); reset() }}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                scanMode === m.key ? 'shadow-md' : 'border-slate-200 hover:border-slate-300'
              }`}
              style={scanMode === m.key ? { borderColor: m.color, background: m.bg } : {}}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: m.bg }}>
                <m.icon className="h-5 w-5" style={{ color: m.color }} />
              </div>
              <span className="text-sm font-semibold text-slate-700 text-center">{m.label}</span>
            </button>
          ))}
        </div>

        {/* Steps indicator (loan mode only) */}
        {scanMode === 'loan' && !result && (
          <div className="flex items-center gap-3 mb-6 p-3 rounded-xl bg-slate-100">
            <div className={`flex items-center gap-2 flex-1 ${step === 'equipment' ? 'opacity-100' : 'opacity-50'}`}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: equipmentQr ? '#0F2D55' : '#0F2D55' }}>
                {equipmentQr ? '✓' : '1'}
              </div>
              <div className="flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600">Équipement</span>
              </div>
            </div>
            <div className="h-px flex-1 bg-slate-300" />
            <div className={`flex items-center gap-2 flex-1 ${step === 'user' ? 'opacity-100' : 'opacity-50'}`}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: step === 'user' ? '#0F2D55' : '#94a3b8' }}>
                2
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-500" />
                <span className="text-xs font-medium text-slate-600">Utilisateur</span>
              </div>
            </div>
          </div>
        )}

        {/* Loan limit error */}
        {loanLimitError && (
          <div className="mb-4 p-4 rounded-2xl border-2 border-red-200 bg-red-50 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-red-700">Limite de prêts atteinte ({MAX_LOANS}/{MAX_LOANS})</p>
              <p className="text-xs text-red-600 mt-0.5">Cet utilisateur doit retourner un équipement avant d&apos;en emprunter un autre.</p>
            </div>
          </div>
        )}

        {/* Result */}
        {result ? (
          <div className="bento-card p-6 text-center animate-scale-in">
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 bg-emerald-50">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
            <h2 className="font-display text-xl font-bold text-slate-800 mb-1">{result.message}</h2>
            <div className="bg-slate-50 rounded-2xl p-4 text-left space-y-2 my-5">
              {result.loan?.equipment && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Équipement</span>
                  <span className="font-semibold text-slate-700">{result.loan.equipment.name}</span>
                </div>
              )}
              {result.loan?.user && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Utilisateur</span>
                  <span className="font-semibold text-slate-700">{result.loan.user.name}</span>
                </div>
              )}
              {result.loan?.status && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Statut</span>
                  <span className="font-semibold text-emerald-600">{result.loan.status}</span>
                </div>
              )}
            </div>
            <button onClick={reset} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, #0F2D55, #059669)' }}>
              <RotateCcw className="h-4 w-4" /> Nouvelle opération
            </button>
          </div>
        ) : (
          <div className="bento-card p-6 space-y-4">
            {error && !loanLimitError && (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-200">
                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 mx-auto border-4 border-[#0F2D55]/20 border-t-[#059669] rounded-full animate-spin mb-3" />
                <p className="text-slate-400 text-sm">Traitement en cours…</p>
              </div>
            ) : (
              <>
                <div className="text-sm font-medium text-slate-600 text-center pb-1">
                  {scanMode === 'loan'
                    ? (step === 'equipment' ? '1. Scannez le QR Code de l\'équipement' : '2. Scannez le QR Code de l\'utilisateur')
                    : 'Scannez le QR Code de l\'équipement à retourner'}
                </div>
                <QRScanner
                  onScanSuccess={scanMode === 'loan' && step === 'user' ? handleUserScan : handleEquipmentScan}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
