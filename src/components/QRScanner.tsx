'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode'
import { CheckCircle2, XCircle, Camera, Type } from 'lucide-react'

interface QRScannerProps {
  onScanSuccess: (text: string) => void
  onScanError?: (msg: string) => void
}

export function QRScanner({ onScanSuccess, onScanError }: QRScannerProps) {
  const [mode, setMode] = useState<'idle' | 'camera' | 'manual'>('idle')
  const [manualInput, setManualInput] = useState('')
  const [feedback, setFeedback] = useState<'success' | 'error' | null>(null)
  const scannerRef = useRef<Html5QrcodeScanner | null>(null)
  const elementId = `qr-scanner-${Math.random().toString(36).slice(2, 8)}`
  const elementIdRef = useRef(elementId)

  const stopCamera = useCallback(() => {
    if (scannerRef.current) {
      try { scannerRef.current.clear() } catch {}
      scannerRef.current = null
    }
  }, [])

  useEffect(() => () => stopCamera(), [stopCamera])

  const handleSuccess = useCallback((text: string) => {
    setFeedback('success')
    stopCamera()
    setMode('idle')
    onScanSuccess(text)
    setTimeout(() => setFeedback(null), 2000)
  }, [onScanSuccess, stopCamera])

  const startCamera = useCallback(() => {
    setMode('camera')
    setTimeout(() => {
      const el = document.getElementById(elementIdRef.current)
      if (!el) return
      scannerRef.current = new Html5QrcodeScanner(
        elementIdRef.current,
        { fps: 10, qrbox: { width: 240, height: 240 }, supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA] },
        false
      )
      scannerRef.current.render(
        (text) => handleSuccess(text),
        (err) => { if (!err.includes('No QR code')) onScanError?.(err) }
      )
    }, 100)
  }, [handleSuccess, onScanError])

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualInput.trim()) {
      handleSuccess(manualInput.trim())
      setManualInput('')
    }
  }

  return (
    <div className="w-full">
      {/* Feedback overlay */}
      {feedback && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center pointer-events-none
          ${feedback === 'success' ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
          <div className={`rounded-3xl p-8 flex flex-col items-center gap-3 animate-scale-in shadow-2xl
            ${feedback === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
            {feedback === 'success'
              ? <CheckCircle2 className="h-16 w-16" />
              : <XCircle className="h-16 w-16" />}
            <p className="font-display font-bold text-xl">{feedback === 'success' ? 'Scanné !' : 'Erreur'}</p>
          </div>
        </div>
      )}

      {/* Idle state */}
      {mode === 'idle' && (
        <div className="flex flex-col gap-3">
          <button
            onClick={startCamera}
            id="start-camera-btn"
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-semibold text-white text-base transition-all hover:scale-[1.02] shadow-xl"
            style={{ background: 'linear-gradient(135deg, #0F2D55, #059669)' }}
          >
            <Camera className="h-5 w-5" />
            Scanner avec la caméra
          </button>
          <button
            onClick={() => setMode('manual')}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-semibold text-slate-700 text-base border-2 border-slate-200 hover:border-[#059669] hover:bg-slate-50 transition-all"
          >
            <Type className="h-5 w-5" />
            Saisie manuelle
          </button>
        </div>
      )}

      {/* Camera mode */}
      {mode === 'camera' && (
        <div className="space-y-4">
          {/* Scanner viewport */}
          <div className="relative rounded-2xl overflow-hidden bg-black" style={{ minHeight: 300 }}>
            <div id={elementIdRef.current} className="w-full" />
            {/* Corner frame overlay */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-[20%]">
                <div className="scan-frame">
                  <div className="scan-corner scan-corner-tl" />
                  <div className="scan-corner scan-corner-tr" />
                  <div className="scan-corner scan-corner-bl" />
                  <div className="scan-corner scan-corner-br" />
                  <div className="scan-line" />
                </div>
              </div>
            </div>
          </div>
          <p className="text-center text-slate-500 text-sm">Centrez le QR Code dans le cadre</p>
          <button
            onClick={() => { stopCamera(); setMode('idle') }}
            className="w-full py-3 rounded-2xl font-semibold text-red-600 border-2 border-red-200 hover:bg-red-50 transition-all"
          >
            Annuler
          </button>
        </div>
      )}

      {/* Manual mode */}
      {mode === 'manual' && (
        <form onSubmit={handleManualSubmit} className="space-y-3">
          <label className="block text-sm font-semibold text-slate-600 mb-1">
            Entrez le code QR manuellement
          </label>
          <input
            autoFocus
            type="text"
            value={manualInput}
            onChange={e => setManualInput(e.target.value)}
            placeholder="Code QR..."
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 focus:border-[#0F2D55] focus:ring-2 focus:ring-[#0F2D55]/10 text-slate-800 placeholder-slate-400 outline-none transition-all font-mono"
          />
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setMode('idle')}
              className="py-3 rounded-2xl font-semibold text-slate-600 border-2 border-slate-200 hover:bg-slate-50 transition-all">
              Retour
            </button>
            <button type="submit"
              className="w-full py-4 rounded-2xl font-bold text-white transition-all hover:scale-[1.02] active:scale-95 shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2"
              style={{ backgroundColor: '#0F2D55' }}>
              Valider
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
