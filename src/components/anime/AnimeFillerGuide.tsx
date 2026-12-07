'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertTriangle, Play, Filter } from 'lucide-react';
import type { EpisodeGuideData } from '@/lib/jikan';

interface AnimeFillerGuideProps {
  guide: EpisodeGuideData | null;
  animeId?: string | number;
  animeTitle?: string;
}

type FilterMode = 'all' | 'canon' | 'filler' | 'recap';

export default function AnimeFillerGuide({
  guide,
  animeId,
  animeTitle,
}: AnimeFillerGuideProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [showAll, setShowAll] = useState(false);

  const episodes = useMemo(() => {
    if (!guide || guide.totalAnalyzed === 0) return [];
    const fillerSet = new Set(guide.fillerEpisodes);
    const recapSet = new Set(guide.recapEpisodes);
    const list: Array<{ ep: number; type: 'canon' | 'filler' | 'recap' }> = [];

    for (let ep = 1; ep <= guide.totalAnalyzed; ep += 1) {
      if (fillerSet.has(ep)) {
        list.push({ ep, type: 'filler' });
      } else if (recapSet.has(ep)) {
        list.push({ ep, type: 'recap' });
      } else {
        list.push({ ep, type: 'canon' });
      }
    }
    return list;
  }, [guide]);

  if (!guide || guide.totalAnalyzed === 0) return null;

  const canonPct = Math.round((guide.canonCount / guide.totalAnalyzed) * 100);
  const fillerPct = Math.round((guide.fillerEpisodes.length / guide.totalAnalyzed) * 100);
  const recapPct = Math.max(0, 100 - canonPct - fillerPct);
  const isPureCanon = guide.fillerEpisodes.length === 0 && guide.recapEpisodes.length === 0;

  const filtered = episodes.filter((item) =>
    filter === 'all' ? true : item.type === filter
  );
  const visible = showAll ? filtered : filtered.slice(0, 48);
  const hasMore = filtered.length > 48 && !showAll;

  return (
    <section id="filler-guide" aria-label="Guia interativo de episódios Canon e Filler">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Guia Canon &amp; Fillers
        </h2>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {guide.totalAnalyzed} episódios analisados{guide.hasMorePages ? '+' : ''}
        </span>
      </div>

      <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-5 sm:p-6 space-y-5">
        {animeTitle && (
          <p className="text-xs text-slate-300/90 leading-relaxed">
            Lista completa de episódios de <strong className="text-white">{animeTitle}</strong>:{' '}
            <strong className="text-emerald-400">{guide.canonCount} canon</strong>
            {guide.fillerEpisodes.length > 0 && (
              <>
                , <strong className="text-amber-400">{guide.fillerEpisodes.length} fillers</strong>
              </>
            )}
            {guide.recapEpisodes.length > 0 && (
              <>
                {' '}e <strong className="text-blue-400">{guide.recapEpisodes.length} recaps</strong>
              </>
            )}
            . Use os filtros abaixo para pular fillers e ir direto ao episódio.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          {isPureCanon ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>100% Canon • Sem episódios Filler</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold">
              <AlertTriangle className="w-4 h-4" />
              <span>
                {guide.fillerEpisodes.length} Filler{guide.fillerEpisodes.length === 1 ? '' : 's'}
                {guide.recapEpisodes.length > 0 ? ` • ${guide.recapEpisodes.length} Recap` : ''}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
            <span className="text-emerald-400">Canon: {guide.canonCount} ({canonPct}%)</span>
            {guide.fillerEpisodes.length > 0 && (
              <span className="text-amber-400">Filler: {guide.fillerEpisodes.length} ({fillerPct}%)</span>
            )}
            {guide.recapEpisodes.length > 0 && (
              <span className="text-blue-400">Recap: {guide.recapEpisodes.length} ({recapPct}%)</span>
            )}
          </div>
        </div>

        {/* Barra proporcional */}
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-800">
          {canonPct > 0 && (
            <div className="bg-emerald-500 h-full" style={{ width: `${canonPct}%` }} title={`Canon: ${canonPct}%`} />
          )}
          {fillerPct > 0 && (
            <div className="bg-amber-500 h-full" style={{ width: `${fillerPct}%` }} title={`Filler: ${fillerPct}%`} />
          )}
          {recapPct > 0 && (
            <div className="bg-blue-500 h-full" style={{ width: `${recapPct}%` }} title={`Recap: ${recapPct}%`} />
          )}
        </div>

        {/* Filtros interativos */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 mr-1">
            <Filter className="w-3 h-3" />
            Filtrar:
          </span>

          {(
            [
              { id: 'all', label: `Todos (${episodes.length})` },
              { id: 'canon', label: `Só Canon (${guide.canonCount})` },
              ...(guide.fillerEpisodes.length > 0
                ? [{ id: 'filler' as const, label: `Só Fillers (${guide.fillerEpisodes.length})` }]
                : []),
              ...(guide.recapEpisodes.length > 0
                ? [{ id: 'recap' as const, label: `Recaps (${guide.recapEpisodes.length})` }]
                : []),
            ] as Array<{ id: FilterMode; label: string }>
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setShowAll(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-800/70 border-white/10 text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tabela / Grade interativa de episódios */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {visible.map(({ ep, type }) => {
            const badgeStyle =
              type === 'filler'
                ? 'bg-amber-500/10 border-amber-500/25 text-amber-300 hover:border-amber-400/50'
                : type === 'recap'
                  ? 'bg-blue-500/10 border-blue-500/25 text-blue-300 hover:border-blue-400/50'
                  : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300 hover:border-emerald-400/50';

            const label = type === 'filler' ? 'Filler' : type === 'recap' ? 'Recap' : 'Canon';

            if (animeId) {
              return (
                <Link
                  key={ep}
                  href={`/player/${animeId}/${ep}`}
                  className={`group flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold transition-colors ${badgeStyle}`}
                >
                  <span className="tabular-nums text-white group-hover:text-blue-300">
                    Ep {ep.toString().padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider font-black">
                    {label}
                    <Play className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100" />
                  </span>
                </Link>
              );
            }

            return (
              <div
                key={ep}
                className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold ${badgeStyle}`}
              >
                <span className="tabular-nums text-white">
                  Ep {ep.toString().padStart(2, '0')}
                </span>
                <span className="text-[9px] uppercase tracking-wider font-black">{label}</span>
              </div>
            );
          })}
        </div>

        {hasMore && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-white/10 text-xs font-bold text-slate-200 transition-colors cursor-pointer"
            >
              Mostrar todos os {filtered.length} episódios
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
