'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Flame,
  Compass,
  Smile,
  Theater,
  Sparkles,
  Ghost,
  Wand2,
  Bot,
  Music,
  Search,
  Brain,
  Heart,
  Rocket,
  Coffee,
  Trophy,
  Zap,
  Skull,
  Tag,
  Tags,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';

export interface GenreStatItem {
  genre: string;
  label: string;
  total: number;
  topTitle?: string;
  topImage?: string;
  topRating?: string | number;
}

const GENRE_ICONS: Record<string, LucideIcon> = {
  Action: Flame,
  Adventure: Compass,
  Comedy: Smile,
  Drama: Theater,
  Fantasy: Sparkles,
  Horror: Ghost,
  'Mahou Shoujo': Wand2,
  Mecha: Bot,
  Music: Music,
  Mystery: Search,
  Psychological: Brain,
  Romance: Heart,
  'Sci-Fi': Rocket,
  'Slice of Life': Coffee,
  Sports: Trophy,
  Supernatural: Zap,
  Thriller: Skull,
};

const GENRE_ACCENTS = [
  'from-blue-600/30 via-slate-900/80 to-slate-950/95',
  'from-rose-600/30 via-slate-900/80 to-slate-950/95',
  'from-amber-600/30 via-slate-900/80 to-slate-950/95',
  'from-emerald-600/30 via-slate-900/80 to-slate-950/95',
  'from-cyan-600/30 via-slate-900/80 to-slate-950/95',
  'from-indigo-600/30 via-slate-900/80 to-slate-950/95',
];

export default function GenresClient({ items }: { items: GenreStatItem[] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.genre.toLowerCase().includes(q) ||
        (item.topTitle && item.topTitle.toLowerCase().includes(q))
    );
  }, [items, query]);

  return (
    <div className="space-y-8">
      {/* Header + Busca */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-14 h-14 bg-blue-600/15 border border-blue-500/25 rounded-2xl flex items-center justify-center text-blue-400 shrink-0">
            <Tags className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tighter uppercase text-white">
              Explorar Gêneros
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm font-medium mt-1">
              Escolha seu estilo favorito e descubra os animes em destaque em cada categoria.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-72 bg-slate-900/80 border border-white/10 focus-within:border-blue-500 rounded-xl px-3.5 py-2.5 transition-colors">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar gênero (ex: Romance)..."
            aria-label="Filtrar gênero"
            className="w-full bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Grid Editorial */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-slate-900/40 border border-white/5 text-slate-400 text-sm">
          Nenhum gênero encontrado para &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item, index) => {
            const IconComp = GENRE_ICONS[item.genre] || Tag;
            const accent = GENRE_ACCENTS[index % GENRE_ACCENTS.length];

            return (
              <Link
                key={item.genre}
                href={`/lista?genre=${encodeURIComponent(item.genre)}`}
                className="group relative h-44 rounded-3xl overflow-hidden bg-slate-900 border border-white/10 hover:border-blue-500/40 transition-all duration-300"
              >
                {item.topImage && (
                  <Image
                    src={item.topImage}
                    alt={item.label}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover opacity-30 group-hover:opacity-45 group-hover:scale-105 transition-all duration-500"
                  />
                )}

                <div className={`absolute inset-0 bg-gradient-to-t ${accent}`} />

                <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white group-hover:bg-blue-600 group-hover:border-blue-400 transition-colors">
                      <IconComp className="w-5 h-5" />
                    </div>

                    {item.total > 0 && item.total < 5000 ? (
                      <span className="px-2.5 py-1 rounded-full bg-black/40 border border-white/10 text-[10px] font-bold text-slate-200">
                        {item.total.toLocaleString('pt-BR')} títulos
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-black/40 border border-white/10 text-[10px] font-bold text-slate-300 inline-flex items-center gap-1 group-hover:text-blue-300">
                        Explorar
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-lg font-black uppercase tracking-tight text-white group-hover:text-blue-300 transition-colors">
                      {item.label}
                    </h2>
                    {item.topTitle && (
                      <p className="text-[11px] text-slate-300/85 truncate mt-0.5">
                        Destaque: <span className="font-semibold text-white">{item.topTitle}</span>
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
