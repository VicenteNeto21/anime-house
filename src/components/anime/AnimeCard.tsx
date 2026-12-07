'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Anime } from '@/lib/api';
import { useLibrary } from '@/context/LibraryContext';
import { dubbedAnimeIds } from '@/lib/dubs';
import { Mic, Star, ArrowUpRight } from 'lucide-react';

interface AnimeCardProps {
  anime: Anime;
  priority?: boolean;
}

const STATUS_CONFIG: { [key: string]: { label: string; color: string } } = {
  CURRENT: { label: 'Assistindo', color: 'bg-blue-600' },
  REPEATING: { label: 'Reassistindo', color: 'bg-indigo-600' },
  PLANNING: { label: 'Na Fila', color: 'bg-amber-600' },
  COMPLETED: { label: 'Visto', color: 'bg-emerald-600' },
  DROPPED: { label: 'Desisti', color: 'bg-rose-600' },
  PAUSED: { label: 'Pausado', color: 'bg-slate-600' },
};

export default function AnimeCard({ anime, priority = false }: AnimeCardProps) {
  const { isInLibrary } = useLibrary();
  const libraryItem = isInLibrary(Number(anime.id));
  const statusInfo = libraryItem ? STATUS_CONFIG[libraryItem.status] : null;
  const isDubbed = dubbedAnimeIds.includes(Number(anime.id)) || dubbedAnimeIds.includes(String(anime.id));
  const hasRating = anime.rating && anime.rating !== 'N/A' && anime.rating !== '0';

  return (
    <Link
      href={`/anime/${anime.id}`}
      className="block w-full group relative aspect-[2/3] overflow-hidden rounded-xl bg-slate-900 border border-white/5 hover:border-blue-500/40 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <Image
        src={anime.poster}
        alt={anime.title}
        fill
        priority={priority}
        className="object-cover transition-transform duration-700 group-hover:scale-105 brightness-[0.88] group-hover:brightness-100"
        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 20vw, 16vw"
      />

      {/* Overlay Gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent opacity-85 group-hover:opacity-70 transition-opacity" />

      {/* Top Badges (limpos e informativos) */}
      <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-1 z-20">
        {hasRating ? (
          <span className="px-1.5 py-0.5 bg-slate-950/85 text-[9px] font-bold rounded text-amber-400 border border-white/10 backdrop-blur-sm flex items-center gap-1">
            <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
            {anime.rating}
          </span>
        ) : (
          <span />
        )}

        <div className="flex flex-col items-end gap-1">
          {statusInfo && (
            <span className={`px-2 py-0.5 ${statusInfo.color} text-[9px] font-black rounded text-white uppercase shadow-lg shadow-black/50`}>
              {statusInfo.label}
            </span>
          )}
          <div className="flex gap-1">
            {isDubbed && (
              <span
                className="px-1.5 py-0.5 bg-slate-900/95 text-[9px] font-black rounded text-amber-400 uppercase border border-amber-500/30 backdrop-blur-sm flex items-center gap-1 shadow-lg shadow-black/50"
                title="Possui Dublagem em Português"
              >
                <Mic className="w-2.5 h-2.5 text-amber-400" /> DUB
              </span>
            )}
            {anime.currentEpisode && (
              <span className="px-1.5 py-0.5 bg-blue-600 text-[9px] font-black rounded text-white uppercase shadow-lg shadow-black/50">
                Ep {anime.currentEpisode}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-3 z-10 flex items-end justify-between gap-2">
        <h3 className="font-bold text-xs leading-snug text-white line-clamp-2 drop-shadow-md group-hover:text-blue-400 transition-colors">
          {anime.title}
        </h3>
        <ArrowUpRight className="w-3.5 h-3.5 text-blue-400 shrink-0 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
      </div>
    </Link>
  );
}
