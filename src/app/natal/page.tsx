import type { Metadata } from 'next';
import { Gift, Sparkles } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import NatalExperienceClient from '@/components/natal/NatalExperienceClient';
import { getNatalAiCuratedSelection } from '@/lib/server/natal-ai';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Especial Natal & Ano Novo: Animes e Filmes com IA | Anime House',
  description:
    'Recomendações de animes e filmes para assistir no Natal e Ano Novo selecionadas por IA gratuita: família, romances de inverno, dublados e maratonas.',
};

function getHolidayCountdowns() {
  const now = new Date();
  const year = now.getFullYear();
  const christmas = new Date(year, 11, 25, 0, 0, 0);
  const newYear = new Date(year + 1, 0, 1, 0, 0, 0);
  const msDay = 1000 * 60 * 60 * 24;

  const daysToChristmas = Math.max(0, Math.ceil((christmas.getTime() - now.getTime()) / msDay));
  const daysToNewYear = Math.max(0, Math.ceil((newYear.getTime() - now.getTime()) / msDay));
  return { daysToChristmas, daysToNewYear };
}

export default async function NatalPage() {
  const [{ picks, poweredByAi }, { daysToChristmas, daysToNewYear }] = await Promise.all([
    getNatalAiCuratedSelection(),
    Promise.resolve(getHolidayCountdowns()),
  ]);

  return (
    <main className="min-h-screen bg-[#05080f] pt-24 pb-20">
      <div className="container mx-auto px-4 lg:px-8 space-y-8">
        <Breadcrumbs items={[{ label: 'Especial Natal & Ano Novo' }]} />

        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b1528] via-slate-900/95 to-[#060913] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-widest">
                <Gift className="w-3.5 h-3.5" />
                <span>Edição Especial de Fim de Ano</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight text-white">
                Especial <span className="text-blue-400">Natal &amp; Ano Novo</span>
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed">
                Recomendações selecionadas por inteligência artificial gratuita para você curtir as festas: filmes para ver com a família, romances e maratonas de férias.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Natal (25/12)
                </p>
                <p className="text-xl font-black text-white mt-0.5">
                  {daysToChristmas === 0 ? 'Hoje!' : `${daysToChristmas}d`}
                </p>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-black/40 border border-white/10 text-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Ano Novo (01/01)
                </p>
                <p className="text-xl font-black text-blue-400 mt-0.5 flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4" />
                  {daysToNewYear}d
                </p>
              </div>
            </div>
          </div>
        </header>

        <NatalExperienceClient initialPicks={picks} poweredByAi={poweredByAi} />
      </div>
    </main>
  );
}
