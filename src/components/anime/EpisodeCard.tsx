'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Anime, AniListAPI } from '@/lib/api';
import { WatchHistory } from '@/lib/history';
import { Clock, Check, Play } from 'lucide-react';

interface EpisodeCardProps {
  anime: Anime;
  hideIfCompleted?: boolean;
}

const formatReleaseTime = (airingAt?: number) => {
  if (!airingAt) return 'Lancado';

  const diffSeconds = Math.max(0, Math.floor(Date.now() / 1000) - airingAt);
  const minutes = Math.floor(diffSeconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'Agora';
  if (minutes < 60) return `${minutes}min atras`;
  if (hours < 24) return `${hours}h atras`;
  if (days < 7) return `${days}d atras`;

  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(airingAt * 1000));
};

const readProgress = (animeId: string | number, episode: number) => {
  if (typeof window === 'undefined') return 0;

  try {
    const progress = JSON.parse(localStorage.getItem('ah_watch_progress') || '{}') as Record<string, number>;
    return progress[`${animeId}_${episode}`] || 0;
  } catch {
    return 0;
  }
};

export default function EpisodeCard({ anime, hideIfCompleted = false }: EpisodeCardProps) {
  const currentEp = anime.episode || 1;
  const [isWatched, setIsWatched] = useState(false);
  const [watchProgress, setWatchProgress] = useState(0);

  useEffect(() => {
    const checkWatched = () => {
      const history = WatchHistory.getAll();
      const item = history.find(h => String(h.id) === String(anime.id));
      const progress = readProgress(anime.id, currentEp);
      const completed = progress >= 90 || Boolean(item && item.episode > currentEp);

      setWatchProgress(progress);
      setIsWatched(completed);
    };

    checkWatched();
    window.addEventListener('ah-history-update', checkWatched);
    return () => window.removeEventListener('ah-history-update', checkWatched);
  }, [anime.id, currentEp]);

  if (hideIfCompleted && isWatched) return null;

  return (
    <Link href={`/player/${anime.id}-${AniListAPI.slugify(anime.title)}/${currentEp}`} className="group flex flex-col cursor-pointer">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900 border border-white/5 group-hover:border-blue-500/30 transition-all duration-300">
        <Image
          src={anime.poster}
          alt={anime.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110 brightness-[0.9] group-hover:brightness-100"
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
        />
        
        {/* Watched Overlay */}
        {isWatched && (
          <div className="absolute inset-0 bg-emerald-500/10 z-10 pointer-events-none" />
        )}

        {/* Top Badges */}
        <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 flex gap-1 z-20">
          <div className="px-1.5 py-0.5 bg-black/70 backdrop-blur-md rounded flex items-center gap-1 border border-white/10">
            <Clock className="w-2.5 h-2.5 text-white/70" />
            <span className="text-[8px] sm:text-[9px] font-black text-white uppercase">{formatReleaseTime(anime.airingAt)}</span>
          </div>
          {isWatched && (
            <div className="px-1.5 py-0.5 bg-emerald-600/90 backdrop-blur-md rounded flex items-center gap-1 border border-emerald-500/30 shadow-lg shadow-emerald-600/20">
              <Check className="w-2.5 h-2.5 text-white" />
              <span className="text-[8px] sm:text-[9px] font-black text-white uppercase">Visto</span>
            </div>
          )}
        </div>

        <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex gap-1 z-20">
          <span className="px-1.5 py-0.5 bg-blue-600/90 text-[8px] sm:text-[9px] font-black rounded text-white uppercase">
            LEG
          </span>
          <span className="hidden sm:inline-flex px-1.5 py-0.5 bg-[#3b82f6] text-[9px] font-black rounded text-white uppercase">
            FULL HD
          </span>
        </div>

        {/* Hover Icon */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
          <div className="w-10 h-10 bg-blue-600 rounded-full shadow-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <Play className="w-4 h-4 text-white fill-current ml-0.5" />
          </div>
        </div>

        {watchProgress > 5 && !isWatched && (
          <div className="absolute left-0 right-0 bottom-0 h-1 bg-white/10 z-20">
            <div className="h-full bg-blue-500" style={{ width: `${Math.min(watchProgress, 100)}%` }} />
          </div>
        )}
      </div>
      
      <div className="pt-2 pb-1 sm:py-3 px-0.5 sm:px-1">
        <h3 className={`font-bold text-xs sm:text-[13px] leading-snug line-clamp-2 group-hover:text-blue-400 transition-colors duration-300 ${isWatched ? 'text-emerald-400' : 'text-slate-100'}`}>
          {anime.title}
        </h3>
        <p className={`text-[10px] font-black mt-1 uppercase tracking-wider sm:tracking-widest ${isWatched ? 'text-emerald-500/60' : 'text-slate-500'}`}>
          EPISÓDIO {currentEp}
        </p>
      </div>
    </Link>
  );
}
