'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { GitBranch, ListOrdered, ArrowRight } from 'lucide-react';
import type { Anime } from '@/lib/api';

type RelationItem = NonNullable<Anime['relations']>[number];

interface CurrentAnimeInfo {
  id: string | number;
  title: string;
  format?: string;
  year?: string | number;
}

const RELATION_META: Record<string, { label: string; order: number; badgeClass: string }> = {
  PREQUEL: {
    label: 'Prelúdio',
    order: 1,
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  SEQUEL: {
    label: 'Continuação',
    order: 2,
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  },
  PARENT: {
    label: 'Obra Principal',
    order: 3,
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  SIDE_STORY: {
    label: 'História Paralela',
    order: 4,
    badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  SPIN_OFF: {
    label: 'Spin-off',
    order: 5,
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
  ALTERNATIVE: {
    label: 'Versão Alternativa',
    order: 6,
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  SUMMARY: {
    label: 'Resumo',
    order: 7,
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
  COMPILATION: {
    label: 'Compilação',
    order: 8,
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
};

export default function AnimeRelationsTree({
  relations,
  currentAnime,
}: {
  relations?: RelationItem[];
  currentAnime?: CurrentAnimeInfo;
}) {
  const prequels = (relations || [])
    .filter((r) => r.relationType === 'PREQUEL')
    .sort((a, b) => Number(a.year || 0) - Number(b.year || 0));

  const sequels = (relations || [])
    .filter((r) => r.relationType === 'SEQUEL')
    .sort((a, b) => Number(a.year || 0) - Number(b.year || 0));

  const extras = (relations || [])
    .filter((r) => r.relationType !== 'PREQUEL' && r.relationType !== 'SEQUEL')
    .sort((a, b) => {
      const orderA = RELATION_META[a.relationType]?.order ?? 99;
      const orderB = RELATION_META[b.relationType]?.order ?? 99;
      if (orderA !== orderB) return orderA - orderB;
      return Number(a.year || 0) - Number(b.year || 0);
    });

  const hasWatchOrder = prequels.length > 0 || sequels.length > 0;
  const [view, setView] = useState<'order' | 'all'>(hasWatchOrder ? 'order' : 'all');

  if (!relations || relations.length === 0) return null;

  const sorted = [...relations].sort((a, b) => {
    const orderA = RELATION_META[a.relationType]?.order ?? 99;
    const orderB = RELATION_META[b.relationType]?.order ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return Number(a.year || 0) - Number(b.year || 0);
  });

  const mainTimeline: Array<
    | { kind: 'rel'; rel: RelationItem }
    | { kind: 'current'; info: CurrentAnimeInfo }
  > = [
    ...prequels.map((rel) => ({ kind: 'rel' as const, rel })),
    ...(currentAnime ? [{ kind: 'current' as const, info: currentAnime }] : []),
    ...sequels.map((rel) => ({ kind: 'rel' as const, rel })),
  ];

  return (
    <section id="relations" aria-label="Árvore de Relações e Ordem Cronológica">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
          <h2 className="text-lg font-black uppercase tracking-tighter text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-blue-400" />
            Árvore da Franquia &amp; Ordem para Assistir
          </h2>
        </div>

        {hasWatchOrder && (
          <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-white/10 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setView('order')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                view === 'order'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              Em que Ordem Assistir
            </button>
            <button
              type="button"
              onClick={() => setView('all')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                view === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Todas ({sorted.length})
            </button>
          </div>
        )}
      </div>

      {view === 'order' && hasWatchOrder ? (
        <div className="space-y-5">
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-4 sm:p-5 space-y-3">
            <p className="text-[11px] font-bold text-slate-300">
              Ordem cronológica recomendada da linha principal:
            </p>

            <div className="space-y-2.5">
              {mainTimeline.map((step, index) => {
                if (step.kind === 'current') {
                  return (
                    <div
                      key={`current-${step.info.id}`}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-blue-600/15 border border-blue-500/40"
                    >
                      <span className="w-8 h-8 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                        {index + 1}º
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="px-2 py-0.5 rounded-md bg-blue-500/20 border border-blue-400/30 text-[9px] font-black uppercase tracking-wider text-blue-300">
                            Você está aqui
                          </span>
                          {(step.info.format || step.info.year) && (
                            <span className="text-[10px] text-slate-400">
                              {[step.info.format, step.info.year].filter(Boolean).join(' • ')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm font-black text-white truncate">
                          {step.info.title}
                        </p>
                      </div>
                    </div>
                  );
                }

                const { rel } = step;
                const meta = RELATION_META[rel.relationType];
                return (
                  <Link
                    key={`order-${rel.relationType}-${rel.id}`}
                    href={`/anime/${rel.id}`}
                    className="group flex items-center gap-3 p-3 rounded-2xl bg-slate-950/60 border border-white/5 hover:border-blue-500/40 hover:bg-slate-900/70 transition-all"
                  >
                    <span className="w-8 h-8 rounded-xl bg-slate-800 border border-white/10 text-slate-200 text-xs font-black flex items-center justify-center shrink-0">
                      {index + 1}º
                    </span>
                    <div className="relative w-10 aspect-[2/3] shrink-0 rounded-lg overflow-hidden bg-slate-800 border border-white/10">
                      <Image
                        src={rel.poster}
                        alt={rel.title}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        {meta && (
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wider ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400">
                          {[rel.format, rel.year].filter(Boolean).join(' • ')}
                        </span>
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-blue-400 transition-colors truncate">
                        {rel.title}
                      </h3>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>

          {extras.length > 0 && (
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">
                Spin-offs, Especiais &amp; Alternativos (Opcionais)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {extras.map((rel) => {
                  const meta = RELATION_META[rel.relationType] || {
                    label: rel.relationType.replace(/_/g, ' '),
                    order: 99,
                    badgeClass: 'bg-white/10 text-slate-300 border-white/15',
                  };
                  return (
                    <Link
                      key={`extra-${rel.relationType}-${rel.id}`}
                      href={`/anime/${rel.id}`}
                      className="group flex items-center gap-3 p-2.5 rounded-2xl bg-slate-900/40 border border-white/5 hover:border-blue-500/40 transition-all"
                    >
                      <div className="relative w-11 aspect-[2/3] shrink-0 rounded-lg overflow-hidden bg-slate-800 border border-white/10">
                        <Image
                          src={rel.poster}
                          alt={rel.title}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wider mb-1 ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-blue-400">
                          {rel.title}
                        </h3>
                        <p className="text-[10px] text-slate-400">
                          {[rel.format, rel.year].filter(Boolean).join(' • ')}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {sorted.map((rel) => {
            const meta = RELATION_META[rel.relationType] || {
              label: rel.relationType.replace(/_/g, ' '),
              order: 99,
              badgeClass: 'bg-white/10 text-slate-300 border-white/15',
            };

            return (
              <Link
                key={`${rel.relationType}-${rel.id}`}
                href={`/anime/${rel.id}`}
                className="group flex items-center gap-3.5 p-3 rounded-2xl bg-slate-900/40 border border-white/5 hover:border-blue-500/40 hover:bg-slate-900/70 transition-all"
              >
                <div className="relative w-14 aspect-[2/3] shrink-0 rounded-xl overflow-hidden bg-slate-800 border border-white/10">
                  <Image
                    src={rel.poster}
                    alt={rel.title}
                    fill
                    sizes="56px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wider mb-1.5 ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                  <h3 className="text-xs font-bold text-white line-clamp-2 group-hover:text-blue-400 transition-colors">
                    {rel.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {[rel.format, rel.year].filter(Boolean).join(' • ')}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
