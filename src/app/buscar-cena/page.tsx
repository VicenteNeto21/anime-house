import Breadcrumbs from '@/components/ui/Breadcrumbs';
import SceneSearchClient from '@/components/search/SceneSearchClient';
import { ScanSearch, ClipboardPaste, Zap, PlayCircle } from 'lucide-react';

export const metadata = {
  title: 'Descobrir Anime por Imagem (Buscar Cena) | Anime House',
  description:
    'Descubra o nome do anime, o episódio e o minuto exato enviando um print ou URL de imagem com reconhecimento visual via Trace.moe.',
};

export default function BuscarCenaPage() {
  return (
    <main className="min-h-screen bg-[#05080f] pt-24 pb-20">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mb-5">
          <Breadcrumbs items={[{ label: 'Buscar por Cena' }]} />
        </div>

        {/* Hero Editorial */}
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b152c] via-slate-900/95 to-[#060913] p-6 sm:p-8 mb-8">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-widest mb-3">
                <ScanSearch className="w-3.5 h-3.5" />
                <span>Reconhecimento Visual • Trace.moe</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-3">
                Descobrir Anime por <span className="text-blue-400">Cena</span>
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed">
                Tem um print ou recorte e não lembra o nome? Envie a imagem, cole com{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/15 text-[11px] font-bold text-white">
                  Ctrl+V
                </kbd>{' '}
                ou informe a URL para identificar o anime, o episódio e o segundo exato.
              </p>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-1 gap-2.5 lg:w-64 shrink-0">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/30 border border-white/10">
                <ClipboardPaste className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="text-[11px] font-bold text-slate-200">1. Envie ou Ctrl+V</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/30 border border-white/10">
                <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="text-[11px] font-bold text-slate-200">2. Análise Instantânea</span>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-black/30 border border-white/10">
                <PlayCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-bold text-slate-200">3. Vá direto ao EP</span>
              </div>
            </div>
          </div>
        </header>

        <SceneSearchClient />
      </div>
    </main>
  );
}
