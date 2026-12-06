import Image from 'next/image';
import Link from 'next/link';
import { GitBranch } from 'lucide-react';
import type { Anime } from '@/lib/api';

type RelationItem = NonNullable<Anime['relations']>[number];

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

export default function AnimeRelationsTree({ relations }: { relations?: RelationItem[] }) {
  if (!relations || relations.length === 0) return null;

  const sorted = [...relations].sort((a, b) => {
    const orderA = RELATION_META[a.relationType]?.order ?? 99;
    const orderB = RELATION_META[b.relationType]?.order ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return Number(a.year || 0) - Number(b.year || 0);
  });

  return (
    <section id="relations" aria-label="Árvore de Relações e Cronologia">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
        <h2 className="text-lg font-black uppercase tracking-tighter text-white flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-blue-400" />
          Árvore da Franquia
        </h2>
      </div>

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
    </section>
  );
}
