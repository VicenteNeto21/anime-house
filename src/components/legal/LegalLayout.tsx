import Link from 'next/link';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { Mail, ShieldCheck, FileText, Scale, History } from 'lucide-react';

export type LegalDocKey = 'privacidade' | 'termos' | 'dmca' | 'versoes';

interface LegalLayoutProps {
  activeDoc: LegalDocKey;
  badge: string;
  accentColor: 'blue' | 'indigo' | 'rose' | 'emerald';
  title: string;
  highlight: string;
  description: string;
  updatedAt: string;
  children: React.ReactNode;
}

const ACCENT_MAP = {
  blue: {
    badge: 'bg-blue-500/10 text-blue-400 border-blue-500/25',
    highlight: 'text-blue-400',
    activeTab: 'bg-blue-600 text-white border-blue-500',
    contactBorder: 'border-blue-500/30',
  },
  indigo: {
    badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/25',
    highlight: 'text-indigo-400',
    activeTab: 'bg-indigo-600 text-white border-indigo-500',
    contactBorder: 'border-indigo-500/30',
  },
  rose: {
    badge: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
    highlight: 'text-rose-400',
    activeTab: 'bg-rose-600 text-white border-rose-500',
    contactBorder: 'border-rose-500/30',
  },
  emerald: {
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    highlight: 'text-emerald-400',
    activeTab: 'bg-emerald-600 text-white border-emerald-500',
    contactBorder: 'border-emerald-500/30',
  },
};

const LEGAL_TABS: { key: LegalDocKey; label: string; href: string; icon: typeof ShieldCheck }[] = [
  { key: 'privacidade', label: 'Privacidade & LGPD', href: '/privacidade', icon: ShieldCheck },
  { key: 'termos', label: 'Termos de Uso', href: '/termos', icon: FileText },
  { key: 'dmca', label: 'DMCA & Direitos', href: '/dmca', icon: Scale },
  { key: 'versoes', label: 'Versões do Site', href: '/versoes', icon: History },
];

export default function LegalLayout({
  activeDoc,
  badge,
  accentColor,
  title,
  highlight,
  description,
  updatedAt,
  children,
}: LegalLayoutProps) {
  const styles = ACCENT_MAP[accentColor];

  return (
    <main className="min-h-screen bg-slate-950 pt-24 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <Breadcrumbs items={[{ label: badge }]} />

        {/* Quick Navigation */}
        <nav
          aria-label="Documentos institucionais"
          className="flex flex-wrap gap-2 mb-10"
        >
          {LEGAL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.key === activeDoc;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  isActive
                    ? styles.activeTab
                    : 'bg-slate-900/70 border-white/10 text-slate-400 hover:text-white hover:border-white/20'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {/* Header */}
        <header className="mb-12 pb-10 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span
              className={`px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] border rounded-lg ${styles.badge}`}
            >
              {badge}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              Atualizado em {updatedAt}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-5">
            {title} <span className={styles.highlight}>{highlight}</span>
          </h1>

          <p className="text-slate-400 text-base md:text-lg leading-relaxed max-w-3xl">
            {description}
          </p>
        </header>

        {/* Content */}
        <div className="space-y-10 text-slate-300 text-sm md:text-base leading-relaxed">
          {children}

          {/* Contact Box */}
          {activeDoc !== 'versoes' && (
            <section className="bg-slate-900/60 border border-white/10 p-8 rounded-3xl text-center">
              <h2 className="text-base font-black text-white uppercase tracking-widest mb-2">
                Canal Oficial de Atendimento
              </h2>
              <p className="text-slate-400 text-sm mb-6 max-w-xl mx-auto">
                Para solicitações formais de direitos autorais, privacidade (LGPD) ou dúvidas sobre estes termos:
              </p>
              <a
                href="mailto:vneto750@gmail.com"
                className={`inline-flex items-center gap-3 px-6 py-3.5 bg-slate-950 border rounded-2xl text-white font-bold text-sm md:text-base hover:bg-slate-800 transition-colors ${styles.contactBorder}`}
              >
                <Mail className="w-4 h-4 text-slate-400" />
                vneto750@gmail.com
              </a>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
