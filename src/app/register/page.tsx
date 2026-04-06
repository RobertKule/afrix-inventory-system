'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { 
  registerStep1Schema, 
  registerStep2Schema, 
  type RegisterStep1, 
  type RegisterStep2, 
  type RegisterFull 
} from '@/lib/validations/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ShieldCheck, User, Mail, Phone, Lock, 
  ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, 
  ChevronLeft, Eye, EyeOff
} from 'lucide-react'

export default function RegisterPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const router = useRouter()

  const step1Form = useForm<RegisterStep1>({
    resolver: zodResolver(registerStep1Schema),
    mode: 'onChange',
  })

  const step2Form = useForm<RegisterStep2>({
    resolver: zodResolver(registerStep2Schema),
    mode: 'onChange',
  })

  const handleNext = async () => {
    if (currentStep === 1) {
      const isValid = await step1Form.trigger()
      if (isValid) setCurrentStep(2)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const onSubmit = async () => {
    const isValid = await step2Form.trigger()
    if (!isValid) return

    setIsLoading(true)
    setError(null)

    try {
      const data: RegisterFull = {
        ...step1Form.getValues(),
        ...step2Form.getValues(),
      }

      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) throw new Error(result.error || "Erreur d'inscription")

      setShowSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue')
    } finally {
      setIsLoading(false)
    }
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="max-w-lg w-full text-center animate-scale-in">
          <div className="w-24 h-24 mx-auto rounded-3xl bg-slate-50 flex items-center justify-center mb-8 shadow-inner">
            <CheckCircle2 className="h-12 w-12 text-[#0F2D55]" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#0F2D55] mb-4 tracking-tight">Demande envoyée !</h1>
          <p className="text-slate-500 mb-10 leading-relaxed max-w-md mx-auto">
            Votre inscription a bien été enregistrée. Un administrateur Afrix Global validera vos accès dans les plus brefs délais.
          </p>
          <Link href="/login" 
            className="inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl font-bold text-white transition-all hover:scale-105 shadow-xl shadow-slate-900/10"
            style={{ backgroundColor: '#0F2D55' }}>
            Aller à la page de connexion <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decoration */}
      <div className="absolute top-0 left-0 w-full h-1 bg-[#0F2D55]" />

      {/* Back to home */}
      <Link href="/" className="absolute top-8 left-8 flex items-center gap-2 text-slate-500 hover:text-[#0F2D55] transition-colors text-sm font-medium">
        <ChevronLeft className="h-4 w-4" /> Retour à l&apos;accueil
      </Link>

      <div className="w-full max-w-md relative z-10 py-10">
        {/* Header */}
        <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-6 mx-auto">
              <CheckCircle2 className="h-8 w-8 text-[#0F2D55] animate-scale-in" />
            </div>
          <h1 className="font-display text-2xl font-bold text-[#0F2D55] tracking-tight">Rejoindre Afrix Global</h1>
          <p className="text-slate-400 text-sm mt-1">Créez votre profil professionnel</p>
        </div>

        {/* Form Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-8 md:p-10 shadow-xl shadow-slate-200/50">
          <div className="flex justify-between items-center mb-8">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900">Étape {currentStep}</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                {currentStep === 1 ? 'Identité & Contact' : 'Sécurité & Rôle'}
              </p>
            </div>
            <div className="flex gap-1.5">
              {[1, 2].map(i => (
                <div key={i} className={`flex-1 h-1.5 w-8 rounded-full transition-all duration-300 ${
                  currentStep >= i ? 'bg-[#0F2D55]' : 'bg-slate-100'
                }`} />
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-100 text-red-600 mb-8 animate-shake">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <p className="text-xs font-semibold">{error}</p>
            </div>
          )}

          {currentStep === 1 ? (
            <form className="space-y-6 animate-slide-right">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Nom complet</label>
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-[#0F2D55] transition-colors" />
                    <input {...step1Form.register('name')} placeholder="Prénom et Nom"
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#0F2D55] focus:ring-4 focus:ring-slate-100 outline-none transition-all text-sm" />
                  </div>
                  {step1Form.formState.errors.name && <p className="mt-2 text-[10px] text-red-500 font-bold">{step1Form.formState.errors.name.message}</p>}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email</label>
                    <input {...step1Form.register('email')} type="email" placeholder="nom@ex.com"
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#0F2D55] focus:ring-4 focus:ring-slate-100 outline-none transition-all text-sm" />
                    {step1Form.formState.errors.email && <p className="mt-2 text-[10px] text-red-500 font-bold">{step1Form.formState.errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Téléphone</label>
                    <input {...step1Form.register('phone')} placeholder="+243..."
                      className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#0F2D55] focus:ring-4 focus:ring-slate-100 outline-none transition-all text-sm" />
                    {step1Form.formState.errors.phone && <p className="mt-2 text-[10px] text-red-500 font-bold">{step1Form.formState.errors.phone.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Genre</label>
                  <div className="flex gap-2">
                    {(['HOMME', 'FEMME', 'AUTRE'] as const).map(g => (
                      <button key={g} type="button" 
                        onClick={() => step1Form.setValue('gender', g, { shouldValidate: true })}
                        className={`flex-1 py-3 rounded-2xl border-2 text-[10px] font-bold transition-all ${
                          step1Form.watch('gender') === g 
                            ? 'border-[#0F2D55] bg-slate-50 text-[#0F2D55]' 
                            : 'border-slate-50 text-slate-400 hover:border-slate-100 hover:bg-slate-50'
                        }`}>
                        {g === 'HOMME' ? 'Homme' : g === 'FEMME' ? 'Femme' : 'Autre'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button type="button" onClick={handleNext}
                className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] shadow-lg shadow-slate-900/10 text-sm mt-4"
                style={{ backgroundColor: '#0F2D55' }}>
                Continuer vers l&apos;étape 2 <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form className="space-y-6 animate-slide-left">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Votre rôle dans l&apos;établissement</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'STAFF', icon: 'Staff', desc: 'Gestionnaire' },
                      { id: 'ETUDIANT', icon: 'Étudiant', desc: 'Accès Scan' },
                      { id: 'STAGIAIRE', icon: 'Stagiaire', desc: 'Accès Scan' }
                    ].map(r => (
                      <button key={r.id} type="button" 
                        onClick={() => step2Form.setValue('role', r.id as any, { shouldValidate: true })}
                        className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
                          step2Form.watch('role') === r.id 
                            ? 'border-[#0F2D55] bg-slate-50 text-[#0F2D55]' 
                            : 'border-slate-50 text-slate-400 hover:border-slate-100 hover:bg-slate-50'
                        }`}>
                        <span className="text-xs font-bold">{r.id}</span>
                        <span className="text-[9px] opacity-60 uppercase">{r.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Mot de passe</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-[#0F2D55] transition-colors" />
                      <input 
                        {...step2Form.register('password')} 
                        type={showPassword ? 'text' : 'password'} 
                        placeholder="Min. 6 caractères"
                        className="w-full pl-11 pr-12 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#0F2D55] focus:ring-4 focus:ring-slate-100 outline-none transition-all text-sm" 
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Confirmation</label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-[#0F2D55] transition-colors" />
                      <input 
                        {...step2Form.register('confirmPassword')} 
                        type={showConfirmPassword ? 'text' : 'password'} 
                        placeholder="Confirmez"
                        className="w-full pl-11 pr-12 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-[#0F2D55] focus:ring-4 focus:ring-slate-100 outline-none transition-all text-sm" 
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button type="button" onClick={handleBack}
                  className="flex-1 py-4 px-6 rounded-2xl font-bold text-slate-400 border border-slate-100 hover:bg-slate-50 active:scale-95 transition-all text-xs flex items-center justify-center gap-2">
                  <ArrowLeft className="h-3 w-3" /> Retour
                </button>
                <button type="button" onClick={onSubmit} disabled={isLoading}
                  className="flex-[2] py-4 px-6 rounded-2xl font-bold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-slate-900/10 text-sm flex items-center justify-center gap-2"
                  style={{ backgroundColor: '#059669' }}>
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Finaliser l&apos;inscription <ShieldCheck className="h-4 w-4" /></>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="text-center mt-10 text-sm text-slate-400">
          Vous avez déjà un compte ?{' '}
          <Link href="/login" className="text-[#0F2D55] font-bold hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
