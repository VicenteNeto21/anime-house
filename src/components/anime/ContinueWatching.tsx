'use client';

import { useCallback, useState, useEffect, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { WatchHistory, HistoryItem } from '@/lib/history';
import { AniListAPI } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Play, X, Clock } from 'lucide-react';

type ResumeSnapshot = {
  time: number;
  duration?: number;
  source?: string;
  server?: string;
  src?: string;
  updatedAt?: number;
};

type AniListWatchingItem = {
  id: string | number;
  title: string;
  cover: string;
  format: string;
  progress: number;
  totalEpisodes?: number;
  updatedAt: number;
};

type AniListMediaListStatus = {
  status?: string;
  progress?: number;
};

const formatWatchTime = (seconds?: number) => {
  if (!seconds || !Number.isFinite(seconds)) return null;
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const normalizeSourceName = (source?: string) => {
  if (!source) return null;

  const labels: Record<string, string> = {
    ao_to: 'Premium',
    direct: 'AnimePlay',
    feral: 'Feral',
    pixel: 'Pixel',
    anivideo: 'AniVideo',
    warez: 'WarezCDN',
    betterflix: 'BetterFlix',
    anroll: 'Anroll',
    busca_ia: 'IA',
  };

  return labels[source] || source.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const readProgressMap = () => {
  if (typeof window === 'undefined') return {};

  try {
    return JSON.parse(localStorage.getItem('ah_watch_progress') || '{}') as Record<string, number>;
  } catch {
    return {};
  }
};

const clearLocalProgressForAnime = (animeId: string | number) => {
  if (typeof window === 'undefined') return;

  const prefixes = [`ah_resume_${animeId}_`, `ah_time_${animeId}_`];
  const keysToRemove: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && prefixes.some((prefix) => key.startsWith(prefix))) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => localStorage.removeItem(key));

  try {
    const progressMap = readProgressMap();
    Object.keys(progressMap).forEach((key) => {
      if (key.startsWith(`${animeId}_`)) delete progressMap[key];
    });
    localStorage.setItem('ah_watch_progress', JSON.stringify(progressMap));
  } catch {
    localStorage.removeItem('ah_watch_progress');
  }
};

const filterAniListCompletedHistory = async (items: HistoryItem[], token: string) => {
  const checked = await Promise.all(
    items.map(async (item) => {
      try {
        const data = await AniListAPI.getMediaListStatus(Number(item.id), token, true);
        const mediaList = data?.MediaList as AniListMediaListStatus | undefined;
        const isCompleted = mediaList?.status === 'COMPLETED';

        if (isCompleted) {
          WatchHistory.remove(item.id);
          clearLocalProgressForAnime(item.id);
          return null;
        }

        return item;
      } catch {
        return item;
      }
    })
  );

  return checked.filter(Boolean) as HistoryItem[];
};

const readResumeSnapshot = (animeId: string | number, episode: number): ResumeSnapshot | null => {
  if (typeof window === 'undefined') return null;

  const saved = localStorage.getItem(`ah_resume_${animeId}_${episode}`);
  if (!saved) return null;

  try {
    const parsed = JSON.parse(saved) as Partial<ResumeSnapshot> | number;
    if (typeof parsed === 'number' && Number.isFinite(parsed)) return { time: parsed };
    if (typeof parsed === 'object' && typeof parsed.time === 'number' && Number.isFinite(parsed.time)) {
      return {
        time: parsed.time,
        duration: typeof parsed.duration === 'number' ? parsed.duration : undefined,
        source: parsed.source,
        src: parsed.src,
        updatedAt: parsed.updatedAt,
      };
    }
  } catch {
    const legacyTime = parseFloat(saved);
    if (Number.isFinite(legacyTime)) return { time: legacyTime };
  }

  return null;
};

const readLatestResumeSnapshot = (animeId: string | number): (ResumeSnapshot & { episode: number }) | null => {
  if (typeof window === 'undefined') return null;

  let latest: (ResumeSnapshot & { episode: number }) | null = null;
  const prefix = `ah_resume_${animeId}_`;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(prefix)) continue;

    const episode = Number(key.replace(prefix, ''));
    if (!Number.isFinite(episode)) continue;

    const saved = localStorage.getItem(key);
    if (!saved) continue;

    try {
      const parsed = JSON.parse(saved) as Partial<ResumeSnapshot>;
      if (typeof parsed.time !== 'number') continue;
      const snapshot = { ...parsed, time: parsed.time, episode } as ResumeSnapshot & { episode: number };
      if (!latest || (snapshot.updatedAt || 0) > (latest.updatedAt || 0)) latest = snapshot;
    } catch {
      const legacyTime = parseFloat(saved);
      if (Number.isFinite(legacyTime) && !latest) latest = { time: legacyTime, episode };
    }
  }

  return latest;
};

const enrichLocalHistory = (items: HistoryItem[]) => {
  const progressMap = readProgressMap();

  return items
    .map((item) => {
      const exactResume = readResumeSnapshot(item.id, item.episode);
      const latestResume = readLatestResumeSnapshot(item.id);
      const resume = exactResume || latestResume;
      const episode = latestResume && !exactResume ? latestResume.episode : item.episode;
      const progress = progressMap[`${item.id}_${episode}`];
      const resumeProgress = resume?.time && resume?.duration ? Math.floor((resume.time / resume.duration) * 100) : 0;
      const bestProgress = Math.max(Number(progress) || 0, resumeProgress || 0);

      return {
        ...item,
        episode,
        resumeTime: resume?.time,
        resumeDuration: resume?.duration,
        resumeSource: resume?.source || resume?.server,
        resumeSrc: resume?.src,
        progress: bestProgress,
        updatedAt: resume?.updatedAt || item.updatedAt,
      };
    })
    .filter((item) => {
      const progress = item.progress || 0;
      const hasResume = Boolean(item.resumeTime && item.resumeTime > 10);
      const isFinished = progress >= 95;

      if (isFinished) {
        WatchHistory.remove(item.id);
        clearLocalProgressForAnime(item.id);
        return false;
      }

      return hasResume || progress > 0 || item.episode > 1;
    });
};

export default function ContinueWatching() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  });
  const historyRef = useRef<HistoryItem[]>([]);
  const loadingRef = useRef(false);
  const fetchedEpThumbsRef = useRef<Set<string>>(new Set());
  const [epThumbs, setEpThumbs] = useState<Record<string, string>>({});

  const loadHistory = useCallback(async (currentPage: number, append = false) => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    setLoading(true);

    try {
      let localHistory: HistoryItem[] = enrichLocalHistory(WatchHistory.getAll());
      const token = typeof window !== 'undefined' ? localStorage.getItem('anilist_token') : null;

      if (token) {
        localHistory = await filterAniListCompletedHistory(localHistory, token);
      }

      const merged: HistoryItem[] = append ? [...historyRef.current] : [...localHistory];

      if (token) {
        const aniListItems = await AniListAPI.getUserWatchingList(token, currentPage, 12);

        if (aniListItems.length < 12) {
          setHasMore(false);
        }

        aniListItems.forEach((ani: AniListWatchingItem) => {
          const alreadyExistsIndex = merged.findIndex((item) => String(item.id) === String(ani.id));
          const aniUpdatedAt = ani.updatedAt * 1000;
          const nextEpisode = ani.progress + 1;
          const totalEpisodes = Number(ani.totalEpisodes) || 0;

          if (totalEpisodes > 0 && ani.progress >= totalEpisodes) return;

          if (alreadyExistsIndex === -1) {
            merged.push({
              id: ani.id,
              title: ani.title,
              cover: ani.cover,
              format: ani.format,
              episode: nextEpisode,
              updatedAt: aniUpdatedAt || Date.now() - 1000,
              isFromAniList: true,
            });
          } else {
            const localItem = merged[alreadyExistsIndex];
            if (aniUpdatedAt > localItem.updatedAt) {
              merged[alreadyExistsIndex] = {
                ...localItem,
                episode: nextEpisode,
                updatedAt: aniUpdatedAt,
                isFromAniList: true,
              };
            } else if (nextEpisode > localItem.episode) {
              merged[alreadyExistsIndex].episode = nextEpisode;
              merged[alreadyExistsIndex].isFromAniList = true;
            }
          }
        });
      } else {
        setHasMore(false);
      }

      const sorted = merged.sort((a, b) => b.updatedAt - a.updatedAt);
      historyRef.current = sorted;
      setHistory(sorted);
    } catch (error) {
      console.error('CONTINUE_WATCHING_SYNC_ERROR:', error);
      if (!append) {
        const fallback = enrichLocalHistory(WatchHistory.getAll()).sort((a, b) => b.updatedAt - a.updatedAt);
        historyRef.current = fallback;
        setHistory(fallback);
      }
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => loadHistory(1), 0);

    const handleUpdate = () => loadHistory(1);
    window.addEventListener('ah-history-update', handleUpdate);
    window.addEventListener('anilist-sync', handleUpdate);

    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener('ah-history-update', handleUpdate);
      window.removeEventListener('anilist-sync', handleUpdate);
    };
  }, [loadHistory]);

  // Busca a capa específica do episódio atual via /api/anizip (limitado aos 6 primeiros para evitar sobrecarga)
  useEffect(() => {
    const targets = history.slice(0, 6).filter((item) => {
      const key = `${item.id}:${item.episode}`;
      return !fetchedEpThumbsRef.current.has(key);
    });
    if (targets.length === 0) return;

    let cancelled = false;
    targets.forEach((item) => {
      const key = `${item.id}:${item.episode}`;
      fetchedEpThumbsRef.current.add(key);

      fetch(`/api/anizip?anilistId=${item.id}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { episodes?: Array<{ episodeNumber: number; thumbnail?: string }> } | null) => {
          if (cancelled || !data?.episodes) return;
          const match = data.episodes.find((ep) => ep.episodeNumber === item.episode);
          if (match?.thumbnail) {
            setEpThumbs((prev) => ({ ...prev, [key]: match.thumbnail! }));
          }
        })
        .catch(() => {});
    });

    return () => {
      cancelled = true;
    };
  }, [history]);

  const scroll = (direction: 'left' | 'right') => {
    if (!emblaApi) return;
    if (direction === 'left') {
      emblaApi.scrollPrev();
    } else {
      emblaApi.scrollNext();
    }
  };

  const handleRemoveItem = (e: React.MouseEvent, animeId: string | number) => {
    e.preventDefault();
    e.stopPropagation();
    WatchHistory.remove(animeId);
    clearLocalProgressForAnime(animeId);
    const next = historyRef.current.filter((h) => String(h.id) !== String(animeId));
    historyRef.current = next;
    setHistory(next);
    window.dispatchEvent(new CustomEvent('ah-history-update'));
  };

  if (history.length === 0 && !loading) return null;

  return (
    <section className="py-6">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <span className="w-1 h-5 bg-blue-500 rounded-full" />
            <h2 className="text-[15px] sm:text-xl font-black uppercase tracking-tight text-white">
              Continuar Assistindo
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll('left')}
              className="hidden sm:flex w-9 h-9 items-center justify-center bg-slate-900/70 hover:bg-slate-800 border border-white/10 rounded-xl transition-colors cursor-pointer"
              aria-label="Rolar para esquerda"
            >
              <ChevronLeft className="w-4 h-4 text-slate-300" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              className="hidden sm:flex w-9 h-9 items-center justify-center bg-slate-900/70 hover:bg-slate-800 border border-white/10 rounded-xl transition-colors cursor-pointer"
              aria-label="Rolar para direita"
            >
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>
            {hasMore && (
              <button
                type="button"
                onClick={() => {
                  const nextPage = page + 1;
                  setPage(nextPage);
                  loadHistory(nextPage, true);
                }}
                disabled={loading}
                className="px-4 py-2 bg-slate-900/70 hover:bg-slate-800 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-300 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loading ? '...' : 'Mais'}
              </button>
            )}
          </div>
        </div>

        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex gap-3 sm:gap-4">
            {history.map((item) => {
              const resumeLabel = formatWatchTime(item.resumeTime);
              const progress =
                item.progress ||
                (item.resumeTime && item.resumeDuration
                  ? Math.floor((item.resumeTime / item.resumeDuration) * 100)
                  : 0);
              const sourceName = normalizeSourceName(item.resumeSource);
              const cardImage = epThumbs[`${item.id}:${item.episode}`] || item.cover;

              return (
                <div
                  key={`${item.id}-${item.episode}`}
                  className="group relative flex-none w-[225px] sm:w-[290px] aspect-[16/9] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-blue-500/50 transition-colors snap-start"
                >
                  <Link
                    href={`/player/${item.id}-${AniListAPI.slugify(item.title)}/${item.episode}`}
                    className="block w-full h-full relative"
                  >
                    <Image
                      src={cardImage}
                      alt={`${item.title} - Episódio ${item.episode}`}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 240px, 290px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-75 group-hover:brightness-95"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-[#05080f]/30 to-black/30" />

                    {/* Badge do Episódio no topo esquerdo */}
                    <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-black uppercase">
                        EP {item.episode.toString().padStart(2, '0')}
                      </span>
                      {resumeLabel && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/75 border border-white/10 text-slate-200 text-[10px] font-bold">
                          <Clock className="w-2.5 h-2.5 text-blue-400" />
                          {resumeLabel}
                        </span>
                      )}
                    </div>

                    {progress > 0 && (
                      <div className="absolute left-0 right-0 bottom-0 h-1 bg-white/15 z-20">
                        <div
                          className="h-full bg-blue-500"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    )}

                    <div className="absolute bottom-0 left-0 right-0 p-3.5 z-10">
                      <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-1 group-hover:text-blue-300 transition-colors">
                        {item.title}
                      </h3>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[10px] font-bold text-slate-300 inline-flex items-center gap-1">
                          <Play className="w-2.5 h-2.5 fill-current text-blue-400" />
                          {resumeLabel ? `Retomar em ${resumeLabel}` : `Continuar Episódio ${item.episode}`}
                        </span>
                        {sourceName && (
                          <span className="shrink-0 text-[9px] font-bold uppercase text-slate-400">
                            {sourceName}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  {/* Botão remover do histórico */}
                  <button
                    type="button"
                    onClick={(e) => handleRemoveItem(e, item.id)}
                    aria-label={`Remover ${item.title} de Continuar Assistindo`}
                    title="Remover do histórico"
                    className="absolute top-2.5 right-2.5 z-30 w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-black/75 hover:bg-red-600 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
