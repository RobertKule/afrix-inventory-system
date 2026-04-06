import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { 
  ShieldCheck, ArrowRight, CheckCircle2, ChevronRight, 
  Layers, Lock, Monitor, Cpu, Zap, Globe, Layout, Activity
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-100 mb-8 animate-fade-in">
            <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md uppercase tracking-wider">Nouveau</span>
            <span className="text-xs font-semibold text-slate-800">L&apos;inventaire intelligent qui tourne à votre rythme</span>
          </div>
          
          <h1 className="font-display text-5xl md:text-7xl font-bold text-[#0F2D55] leading-[1.1] mb-6 tracking-tight animate-fade-in-up">
            L&apos;excellence dans la gestion <br />
            <span className="text-[#0F2D55]/60">
              d&apos;Inventaire & Présence
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up delay-100">
            Afrix Global sécurise vos équipements, simplifie le pointage de présence et automatise votre logistique grâce au QR Code. La solution de confiance pour les entreprises de Goma.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-200">
            <Link href="/register" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white transition-all hover:brightness-110 active:scale-95 shadow-lg shadow-slate-900/10"
              style={{ backgroundColor: '#0F2D55' }}>
              Démarrer gratuitement
            </Link>
            <Link href="#solutions" 
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all active:scale-95">
              Voir nos solutions
            </Link>
          </div>

          {/* Hero Graphic */}
          <div className="relative max-w-5xl mx-auto mt-20 animate-fade-in delay-300">
            <div className="relative z-10 bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white z-10" />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 p-8 border border-slate-100 rounded-3xl bg-slate-50/50">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-square rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-center p-6 group hover:border-[#0F2D55]/30 transition-all">
                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-6 text-[#0F2D55] transition-transform group-hover:scale-110">
                      {i === 1 ? <Layers /> : i === 2 ? <ShieldCheck /> : <Cpu />}
                    </div>
                    <div className="space-y-2 w-full">
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#0F2D55]/20 animate-pulse" style={{ width: i === 1 ? '70%' : i === 2 ? '45%' : '85%' }} />
                      </div>
                      <div className="h-2 w-2/3 bg-slate-50 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-slate-100 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By */}
      <section className="py-12 border-y border-slate-100 bg-slate-50/30">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-10">Fidélité des équipes de sécurité à Goma</p>
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-16 opacity-30 grayscale hover:grayscale-0 transition-all duration-500">
            {/* Logos placeholders */}
            <div className="text-xl font-bold text-slate-800">Salesforce</div>
            <div className="text-xl font-bold text-slate-800">Slack</div>
            <div className="text-xl font-bold text-slate-800">Notion</div>
            <div className="text-xl font-bold text-slate-800">Stripe</div>
            <div className="text-xl font-bold text-slate-800">Zendesk</div>
            <div className="text-xl font-bold text-slate-800">Snowflake</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="solutions" className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[10px] font-bold text-[#0F2D55] uppercase tracking-widest mb-4 opacity-60">Pourquoi Afrix Global ?</p>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-[#0F2D55] mb-6">Une logistique intelligente & continue</h2>
            <p className="text-slate-500 max-w-2xl mx-auto leading-relaxed">
              Dépassez les registres papier risqués. Afrix Global maintient vos équipements et vos équipes visibles et sous contrôle en permanence, partout à Goma.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'Inventaire par QR', desc: 'Identifiez et suivez chaque matériel instantanément. Un scan suffit pour connaître l\'état et la localisation de vos équipements.', icon: Zap, color: 'text-[#0F2D55]', bg: 'bg-slate-50' },
              { title: 'Présence Automatisée', desc: 'Simplifiez le pointage de vos agents et stagiaires. Un système précis qui élimine les fraudes et les erreurs de saisie.', icon: Lock, color: 'text-[#0F2D55]', bg: 'bg-slate-100' },
              { title: 'Sécurité Maximale', desc: 'Définissez des limites de prêt et recevez des alertes immédiates en cas de matériel non retourné ou de retard de présence.', icon: ShieldCheck, color: 'text-[#0F2D55]', bg: 'bg-slate-50' }
            ].map((f, i) => (
              <div key={i} className="p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:border-[#0F2D55]/20 transition-all group">
                <div className={`w-12 h-12 rounded-xl ${f.bg} ${f.color} flex items-center justify-center mb-6`}>
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-[#0F2D55] mb-4">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Detailed Features / Value Prop */}
      <section className="py-24 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          {/* Row 1 */}
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 space-y-6">
              <p className="text-[10px] font-bold text-[#0F2D55] uppercase tracking-widest opacity-60">Comment ça marche</p>
              <h3 className="text-3xl md:text-4xl font-display font-bold text-[#0F2D55]">Optimisez votre flux logistique</h3>
              <p className="text-slate-500 leading-relaxed">
                Un processus simple et continu qui protège vos biens matériels au sein de votre établissement.
              </p>
              <ul className="space-y-4">
                {[
                  'Scan instantané via n\'importe quel smartphone',
                  'Validation automatique des droits d\'accès',
                  'Historique complet des mouvements en temps réel',
                  'Alertes par SMS et notifications admin'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-[#0F2D55] mt-0.5" />
                    <span className="text-slate-600 font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex-1 w-full max-w-lg aspect-video bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden group">
              <div className="p-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                <div className="h-3 w-3 rounded-full bg-slate-200" />
                <div className="h-3 w-3 rounded-full bg-slate-200" />
                <div className="h-3 w-3 rounded-full bg-slate-200" />
              </div>
              <div className="p-8 space-y-4">
                <div className="h-4 w-1/3 bg-slate-100 rounded-lg" />
                <div className="h-20 w-full bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-[#0F2D55]">
                    <Zap className="animate-pulse" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-10 bg-slate-50 rounded-xl" />
                  <div className="h-10 bg-[#0F2D55]/5 rounded-xl border border-[#0F2D55]/10" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Outcome Section */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[10px] font-bold text-[#0F2D55] uppercase tracking-widest mb-4 opacity-60">L&apos;impact Afrix Global</p>
            <h2 className="text-3xl md:text-5xl font-display font-bold text-[#0F2D55] mb-6">Des résultats concrets</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bento-card p-10 bg-[#0F2D55] border-none relative overflow-hidden">
              <div className="relative z-10">
                <CheckCircle2 className="h-10 w-10 text-white/50 mb-6" />
                <p className="text-4xl font-bold text-white mb-2">99.9%</p>
                <p className="text-white/60 text-sm">Précision des inventaires enregistrés via QR</p>
              </div>
            </div>
            <div className="space-y-10">
              {[
                { label: 'Efficacité opérationnelle', value: '< 15 secondes', sub: 'Pour traiter un pointage de présence complet' },
                { label: 'Gain de productivité', value: '4x plus rapide', sub: 'Que la saisie manuelle dans des registres physiques' }
              ].map((item, i) => (
                <div key={i} className="border-b border-slate-100 pb-8">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">{item.label}</p>
                  <p className="text-3xl font-bold text-[#0F2D55] mb-1">{item.value}</p>
                  <p className="text-sm text-slate-500">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 px-4 container mx-auto">
        <div className="rounded-[2.5rem] p-12 md:p-20 text-center relative overflow-hidden bg-[#0F2D55]">
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-8">
              Prenez le contrôle de votre logistique dès aujourd&apos;hui.
            </h2>
            <Link href="/register" 
              className="inline-flex items-center justify-center px-10 py-5 rounded-2xl font-bold text-[#0F2D55] bg-white transition-all hover:scale-105 active:scale-95 shadow-xl shadow-slate-900/20">
              Démarrer avec Afrix Global
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#020617] pt-24 pb-12 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-12 mb-20">
            <div className="col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-white/50" />
                </div>
                <span className="font-display font-bold text-white text-lg">Afrix Global</span>
              </Link>
              <p className="text-slate-400 text-sm max-w-xs mb-8">
                Solution leader en gestion d&apos;inventaire et présence pour les établissements dynamiques de la région des Grands Lacs.
              </p>
              <div className="flex gap-4">
                {[Globe, Layout, Activity].map((Icon, i) => (
                  <button key={i} className="text-slate-500 hover:text-white transition-colors">
                    <Icon className="h-5 w-5" />
                  </button>
                ))}
              </div>
            </div>
            
            {[
              { title: 'Produit', links: ['Infrastructures', 'Identité', 'Accès API', 'Dashboarding'] },
              { title: 'Entreprise', links: ['À propos', 'Carrières', 'Presse', 'Sécurité'] },
              { title: 'Ressources', links: ['Documentation', 'Blog', 'API Reference', 'Support'] }
            ].map((col, i) => (
              <div key={i}>
                <h4 className="font-bold text-sm mb-6 uppercase tracking-wider">{col.title}</h4>
                <ul className="space-y-4">
                  {col.links.map(link => (
                    <li key={link}>
                      <Link href="#" className="text-slate-400 hover:text-white text-sm transition-colors">{link}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-slate-500 text-xs text-center">© 2026 Afrix Global Inc. Tous droits réservés.</p>
            <div className="flex gap-8 text-slate-500 text-xs">
              <Link href="#" className="hover:text-white transition-colors">Conditions d&apos;utilisation</Link>
              <Link href="#" className="hover:text-white transition-colors">Politique de confidentialité</Link>
              <Link href="#" className="hover:text-white transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
