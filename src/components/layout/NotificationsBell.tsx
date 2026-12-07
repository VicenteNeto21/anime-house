'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { Bell, Play } from 'lucide-react';
import { AniListAPI } from '@/lib/api';
import { WatchHistory } from '@/lib/history';

interface AiringRelease {
  id: number;
  title: string;
  poster: string;
  episode: number;
  airingAt: number;
  airedRecently: boolean;
}

export default function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [watchedIds, setWatchedIds] = useState<Set<string>>(new Set());
  const [nowSec, setNowSec] = useState(0);
  const [idleReady, setIdleReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncLocal = () => {
      const ids = new Set<string>();
      for (const item of WatchHistory.getAll()) {
        ids.add(String(item.id));
      }
      try {
        const favRaw = localStorage.getItem('ah_local_favorites');
        if (favRaw) {
          const favs = JSON.parse(favRaw) as Array<{ id?: string | number }>;
          for (const f of favs) {
            if (f?.id) ids.add(String(f.id));
          }
        }
      } catch {
        // Ignore invalid localStorage
      }
      setWatchedIds(ids);
    };

    syncLocal();
    const initTimer = window.setTimeout(() => setNowSec(Math.floor(Date.now() / 1000)), 0);
    const idleTimer = window.setTimeout(() => setIdleReady(true), 2500);
    window.addEventListener('ah-history-update', syncLocal);
    window.addEventListener('storage', syncLocal);
    return () => {
      window.clearTimeout(initTimer);
      window.clearTimeout(idleTimer);
      window.removeEventListener('ah-history-update', syncLocal);
      window.removeEventListener('storage', syncLocal);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { data: schedule = [] } = useQuery({
    queryKey: ['navbar-airing-schedule'],
    enabled: watchedIds.size > 0 && (open || idleReady),
    staleTime: 15 * 60 * 1000,
    queryFn: () => AniListAPI.getAiringSchedule(),
  });

  const releases: AiringRelease[] = useMemo(() => {
    if (!schedule || watchedIds.size === 0 || nowSec === 0) return [];
    const dayStart = nowSec - 24 * 3600;
    const dayEnd = nowSec + 24 * 3600;
    const seen = new Set<number>();
    const list: AiringRelease[] = [];

    for (const item of schedule as Array<{
      airingAt?: number;
      episode?: number;
      media?: {
        id?: number;
        title?: string | { romaji?: string; english?: string };
        poster?: string;
        coverImage?: { large?: string; medium?: string };
      };
    }>) {
      const id = item?.media?.id;
      const airingAt = item?.airingAt || 0;
      if (!id || !watchedIds.has(String(id)) || seen.has(id)) continue;
      if (airingAt < dayStart || airingAt > dayEnd) continue;

      const resolvedTitle =
        typeof item.media?.title === 'string'
          ? item.media.title
          : item.media?.title?.english || item.media?.title?.romaji || 'Anime';
      const resolvedPoster =
        item.media?.poster ||
        item.media?.coverImage?.large ||
        item.media?.coverImage?.medium ||
        '';

      seen.add(id);
      list.push({
        id,
        title: resolvedTitle,
        poster: resolvedPoster,
        episode: item.episode || 1,
        airingAt,
        airedRecently: airingAt <= nowSec,
      });
    }

    return list.sort((a, b) => Number(b.airedRecently) - Number(a.airedRecently) || a.airingAt - b.airingAt);
  }, [schedule, watchedIds, nowSec]);

  const releasedCount = releases.filter((r) => r.airedRecently).length;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
        aria-label="Meus animes com episódio hoje"
        aria-expanded={open}
        title="Meus Animes Hoje"
      >
        <Bell className="w-4 h-4" />
        {releases.length > 0 && (
          <span
            className={`absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center ${
              releasedCount > 0 ? 'bg-emerald-500 text-slate-950' : 'bg-blue-600 text-white'
            }`}
          >
            {releases.length}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-3 top-[4.5rem] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-3 sm:w-80 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[120]">
          <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
              Meus Animes Hoje
            </p>
            <Link
              href="/calendario"
              onClick={() => setOpen(false)}
              className="text-[10px] font-bold text-blue-400 hover:underline"
            >
              Ver calendário
            </Link>
          </div>

          {releases.length === 0 ? (
            <div className="p-4 text-center">
              <p className="text-xs text-slate-400">
                Nenhum episódio novo hoje para os animes do seu histórico/favoritos.
              </p>
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
              {releases.map((rel) => (
                <Link
                  key={`${rel.id}-${rel.episode}`}
                  href={`/player/${rel.id}/${rel.episode}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 p-3 hover:bg-white/5 transition-colors group"
                >
                  <div className="relative w-10 h-14 rounded-lg overflow-hidden bg-slate-800 shrink-0 border border-white/10">
                    {rel.poster && (
                      <Image
                        src={rel.poster}
                        alt={rel.title}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white truncate group-hover:text-blue-400">
                      {rel.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Ep {rel.episode.toString().padStart(2, '0')} •{' '}
                      <span className={rel.airedRecently ? 'text-emerald-400 font-bold' : 'text-blue-300'}>
                        {rel.airedRecently
                          ? 'Disponível hoje'
                          : new Date(rel.airingAt * 1000).toLocaleTimeString('pt-BR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                      </span>
                    </p>
                  </div>
                  <Play className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
