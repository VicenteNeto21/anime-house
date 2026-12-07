'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import { useHotkeys } from 'react-hotkeys-hook';
import { toast } from 'sonner';
import {
  Star,
  Clock,
  BookOpen,
  Gem,
  ExternalLink,
  VideoOff,
  Eye,
  EyeOff,
  FastForward,
} from 'lucide-react';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { Anime, AniListAPI, TMDBAPI } from '@/lib/api';
import { getEmbedSources, getMovieEmbedSources, AudioOption } from '@/lib/embeds';
import { WatchHistory } from '@/lib/history';
import { translateEpisodeTitle } from '@/lib/episodeTitles';
import { AniSkipAPI, SkipTime } from '@/lib/aniskip';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import PlayerControlsBar from '@/components/player/PlayerControlsBar';
import EpisodeSidebar from '@/components/player/EpisodeSidebar';
import CloudflareDnsBanner from '@/components/player/CloudflareDnsBanner';
import NextEpisodeCountdown from '@/components/player/NextEpisodeCountdown';
import ReportEpisodeModal from '@/components/player/ReportEpisodeModal';
import UnreleasedEpisodeBanner from '@/components/player/UnreleasedEpisodeBanner';
import EpisodeReactions from '@/components/player/EpisodeReactions';
import CommentsSection from '@/components/comments/CommentsSection';
import AdBanner from '@/components/ads/AdBanner';
import { ADSENSE_SLOTS } from '@/lib/adsense';

const ArtVideoPlayer = dynamic(() => import('@/components/player/ArtVideoPlayer'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950">
      <div className="w-10 h-10 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest animate-pulse">
        Carregando ArtPlayer...
      </p>
    </div>
  ),
});

const BEST_PLAYER_ORDER = [
  'embedplay',
  'cno',
  'streambetter',
  'zoko',
  'vidlink',
  '1337embed',
  'megaplay',
  'zoko-backup',
  'streambetter-s1',
  'embedplay-s1',
  'vidfast',
  'vidsrc',
  'embedsu',
  'smashystream',
  '2embed',
  'maximaimg',
];

function formatSkipTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function getSkipLabel(skipType: string): string {
  if (skipType === 'op' || skipType === 'mixed-op') return 'Abertura (OP)';
  if (skipType === 'ed' || skipType === 'mixed-ed') return 'Encerramento (ED)';
  if (skipType === 'recap') return 'Resumo';
  return 'Pular';
}

export interface PlayerV2ClientProps {
  id: string;
  slug: string;
  currentEp: number;
  initialAnime: Anime;
  initialTmdbId: string | number | null;
  initialImdbId: string | null;
  initialSeason: number;
  initialAniskip: SkipTime[];
  episodeStatus?: 'canon' | 'filler' | 'recap' | null;
  episodeSynopsis?: string | null;
}

export default function PlayerV2Client({
  id,
  slug,
  currentEp,
  initialAnime,
  initialTmdbId,
  initialImdbId,
  initialSeason,
  initialAniskip,
  episodeStatus = null,
  episodeSynopsis = null,
}: PlayerV2ClientProps) {
  const router = useRouter();
  const [anime, setAnime] = useState<Anime>(initialAnime);
  const [tmdbId, setTmdbId] = useState<string | number | null>(initialTmdbId);
  const [imdbId, setImdbId] = useState<string | null>(initialImdbId);
  const [tmdbSeason, setTmdbSeason] = useState<number>(initialSeason || 1);

  const preferredAudio = usePlayerStore((s) => s.preferredAudio);
  const preferredServer = usePlayerStore((s) => s.preferredServer);
  const lastServerByAnime = usePlayerStore((s) => s.lastServerByAnime);
  const setAnimeServer = usePlayerStore((s) => s.setAnimeServer);
  const isTheaterMode = usePlayerStore((s) => s.isTheaterMode);
  const setIsTheaterMode = usePlayerStore((s) => s.setTheaterMode);
  const sidebarOpen = usePlayerStore((s) => s.sidebarOpen);
  const setSidebarOpen = usePlayerStore((s) => s.setSidebarOpen);

  const rememberedServer = lastServerByAnime[String(initialAnime.id)];
  const [manualSource, setManualSource] = useState<string | null>(null);
  const activeSource =
    manualSource ||
    (rememberedServer && rememberedServer !== 'webtor'
      ? rememberedServer
      : preferredServer === 'auto'
        ? 'streambetter'
        : preferredServer);
  const [audio, setAudio] = useState<AudioOption>(preferredAudio);
  const [showServerMenu, setShowServerMenu] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [isLightsOff, setIsLightsOff] = useState(false);
  const [showNextCountdown, setShowNextCountdown] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isCheckingBestPlayer, setIsCheckingBestPlayer] = useState(false);
  const [synopsisForKey, setSynopsisForKey] = useState<string | null>(null);
  const episodeKey = `${id}:${currentEp}`;
  const showSynopsis = synopsisForKey === episodeKey;

  const triedBestPlayersRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    triedBestPlayersRef.current.clear();
  }, [id, currentEp]);

  // 1. Enriquecer títulos e thumbnails dos episódios sem bloquear o player
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/anizip?anilistId=${initialAnime.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((zipData: { episodes?: Array<{ episodeNumber: number; title: string; thumbnail?: string }> } | null) => {
        const zipEps = zipData?.episodes;
        if (cancelled || !zipEps || zipEps.length === 0) return;

        setAnime((prev) => {
          const total = Number(prev.episodesReleased) || Number(prev.episodes) || zipEps.length;
          const merged = Array.from({ length: total }, (_, i) => {
            const epNum = i + 1;
            const existing = prev.streamingEpisodes?.[i];
            const zip = zipEps.find((z) => z.episodeNumber === epNum);
            return {
              title: zip?.title ? `Episode ${epNum} - ${zip.title}` : existing?.title || `Episódio ${epNum}`,
              thumbnail: existing?.thumbnail || zip?.thumbnail || '',
              url: existing?.url || '',
            };
          });
          return { ...prev, streamingEpisodes: merged };
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [initialAnime.id]);

  // 2. Fallback TMDB
  useEffect(() => {
    if (tmdbId) return;
    let cancelled = false;
    const findTmdbFallback = async () => {
      const titles = [anime.titleRomaji, anime.titleEnglish, anime.title].filter(Boolean) as string[];
      for (const title of titles) {
        const res = await TMDBAPI.findIdByTitle(title);
        if (cancelled) return;
        if (res?.id) {
          let fallbackSeason = res.season || 1;
          if (fallbackSeason > 1) {
            try {
              const checkRes = await fetch(
                `/api/embedplay/status?tmdb=${res.id}&sea=${fallbackSeason}&epi=${currentEp}&type=tv`
              );
              if (checkRes.ok) {
                const checkData = await checkRes.json();
                if (!checkData.available) fallbackSeason = 1;
              }
            } catch {
              fallbackSeason = 1;
            }
          }
          if (!cancelled) {
            setTmdbId(res.id);
            if (res.imdbId) setImdbId(res.imdbId);
            setTmdbSeason(fallbackSeason);
          }
          return;
        }
      }
    };
    findTmdbFallback();
    return () => {
      cancelled = true;
    };
  }, [tmdbId, anime.titleRomaji, anime.titleEnglish, anime.title, currentEp]);

  // 3. Salvar histórico local
  useEffect(() => {
    WatchHistory.save(
      { id: anime.id, title: anime.title, poster: anime.poster, format: anime.format },
      currentEp
    );
  }, [anime.id, anime.title, anime.poster, anime.format, currentEp]);

  // 4. Sincronizar progresso AniList
  useEffect(() => {
    const syncAniList = async () => {
      const token = localStorage.getItem('anilist_token');
      if (!token) return;
      const status = await AniListAPI.getMediaListStatus(Number(anime.id), token);
      const isCompleted = status?.status === 'COMPLETED';
      const currentProgress = status?.progress || 0;
      if (!isCompleted && currentEp > currentProgress) {
        await AniListAPI.saveMediaListEntry(Number(anime.id), 'CURRENT', currentEp, token);
        window.dispatchEvent(new Event('anilist-sync'));
      }
    };
    syncAniList();
  }, [anime.id, currentEp]);

  // 5. Termômetro de Servidores (24h)
  const { data: serverHealthData } = useQuery<{
    health?: Record<string, 'green' | 'yellow' | 'red'>;
  }>({
    queryKey: ['server-health'],
    staleTime: 2 * 60 * 1000,
    queryFn: async () => {
      const res = await fetch('/api/report');
      if (!res.ok) return { health: {} };
      return res.json();
    },
  });
  const serverHealth = serverHealthData?.health || {};

  // 6. AniSkip
  const { data: aniskip = initialAniskip } = useQuery<SkipTime[]>({
    queryKey: ['aniskip', anime.malId, currentEp],
    initialData: initialAniskip,
    enabled: Boolean(anime.malId) && initialAniskip.length === 0,
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () => AniSkipAPI.getSkipTimes(anime.malId!, currentEp),
  });

  const effectiveSlug = useMemo(
    () => slug || AniListAPI.slugify(anime.titleRomaji || anime.titleEnglish || anime.title),
    [slug, anime.titleRomaji, anime.titleEnglish, anime.title]
  );

  const isMovie =
    anime.format?.toUpperCase() === 'MOVIE' || anime.format?.toLowerCase().includes('filme');

  const sources = useMemo(() => {
    return isMovie
      ? getMovieEmbedSources(tmdbId || '', audio, effectiveSlug, imdbId || undefined, anime.id, anime.malId || undefined)
      : getEmbedSources(tmdbId || '', tmdbSeason, currentEp, audio, effectiveSlug, imdbId || undefined, anime.id, anime.malId || undefined);
  }, [isMovie, tmdbId, imdbId, tmdbSeason, currentEp, audio, effectiveSlug, anime.id, anime.malId]);

  const currentSource = sources.find((s) => s.id === activeSource) || sources[0];
  const currentUrl = currentSource?.url;

  const totalEps = Number(anime.episodesReleased) || Number(anime.episodes) || currentEp;
  const hasPrev = currentEp > 1;
  const hasNext = currentEp < totalEps;

  const goToEp = useCallback(
    (ep: number) => {
      setShowNextCountdown(false);
      router.push(`/player-v2/${id}/${ep}`);
    },
    [id, router]
  );

  const hotkeysEnabled = !showReportModal;
  useHotkeys('n', () => hasNext && goToEp(currentEp + 1), { enabled: hotkeysEnabled }, [hasNext, currentEp, goToEp]);
  useHotkeys('p', () => hasPrev && goToEp(currentEp - 1), { enabled: hotkeysEnabled }, [hasPrev, currentEp, goToEp]);
  useHotkeys('l', () => setIsLightsOff((prev) => !prev), { enabled: hotkeysEnabled });
  useHotkeys('t', () => setIsTheaterMode(!isTheaterMode), { enabled: hotkeysEnabled }, [isTheaterMode, setIsTheaterMode]);
  useHotkeys('b', () => setSidebarOpen(!sidebarOpen), { enabled: hotkeysEnabled }, [sidebarOpen, setSidebarOpen]);
  useHotkeys('escape', () => setIsLightsOff(false), { enabled: hotkeysEnabled });

  const handleVideoEnded = useCallback(() => {
    if (hasNext) setShowNextCountdown(true);
  }, [hasNext]);

  // 7. StreamBetter postMessage listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://streambetter.lat' && event.origin !== 'https://streambetter.shop') {
        return;
      }
      if (event.data?.type !== 'streambetter:progress') return;
      if (event.data.state === 'ended') {
        handleVideoEnded();
      } else {
        WatchHistory.save(
          { id: anime.id, title: anime.title, poster: anime.poster, format: anime.format },
          currentEp
        );
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [anime.id, anime.title, anime.poster, anime.format, currentEp, handleVideoEnded]);

  const handleSourceChange = (sourceId: string) => {
    const source = sources.find((s) => s.id === sourceId);
    if (!source) return;
    setManualSource(sourceId);
    setAnimeServer(anime.id, sourceId);
    setShowServerMenu(false);
    setIframeKey((prev) => prev + 1);
  };

  const handleSelectBestPlayer = async () => {
    if (sources.length === 0 || isCheckingBestPlayer) return;
    setIsCheckingBestPlayer(true);
    try {
      const currentId = currentSource?.id || activeSource;
      triedBestPlayersRef.current.add(currentId);

      const healthScore = (sid: string) => {
        const h = serverHealth[sid];
        return h === 'red' ? 2 : h === 'yellow' ? 1 : 0;
      };

      const ordered = [...sources].sort((a, b) => {
        const hDiff = healthScore(a.id) - healthScore(b.id);
        if (hDiff !== 0) return hDiff;
        const idxA = BEST_PLAYER_ORDER.indexOf(a.id);
        const idxB = BEST_PLAYER_ORDER.indexOf(b.id);
        return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
      });

      if (tmdbId && !triedBestPlayersRef.current.has('embedplay')) {
        const embedPlaySource = ordered.find((s) => s.id === 'embedplay');
        if (embedPlaySource) {
          try {
            const res = await fetch(
              `/api/embedplay/status?tmdb=${tmdbId}&sea=${tmdbSeason}&epi=${currentEp}&type=${isMovie ? 'movie' : 'tv'}`
            );
            if (res.ok) {
              const data = (await res.json()) as { available?: boolean };
              if (data.available) {
                triedBestPlayersRef.current.add(embedPlaySource.id);
                handleSourceChange(embedPlaySource.id);
                toast.success(`Abrindo no melhor player: ${embedPlaySource.name}`);
                return;
              }
            }
          } catch {
            // Segue na fila
          }
          triedBestPlayersRef.current.add('embedplay');
        }
      }

      let candidates = ordered.filter((s) => s.id !== currentId && !triedBestPlayersRef.current.has(s.id));
      if (candidates.length === 0) {
        triedBestPlayersRef.current.clear();
        triedBestPlayersRef.current.add(currentId);
        candidates = ordered.filter((s) => s.id !== currentId);
      }

      const nextBest = candidates[0] || ordered[0];
      if (nextBest && nextBest.id !== currentId) {
        triedBestPlayersRef.current.add(nextBest.id);
        handleSourceChange(nextBest.id);
        toast.info(`Alternado para: ${nextBest.name}`);
      } else {
        toast.info('Você já está no melhor servidor disponível para este episódio.');
      }
    } finally {
      setIsCheckingBestPlayer(false);
    }
  };

  const epData = anime.streamingEpisodes?.find((e) => parseInt(e.title.replace(/\D/g, ''), 10) === currentEp);
  const epTitle = epData?.title ? translateEpisodeTitle(epData.title) : `Episódio ${currentEp}`;

  return (
    <div className="flex flex-col min-h-screen bg-[#06080e]">
      {isLightsOff && (
        <div
          onClick={() => setIsLightsOff(false)}
          className="fixed inset-0 bg-black/92 z-40 transition-opacity cursor-pointer"
          aria-label="Acender luzes"
        />
      )}

      {/* Fundo Banner Desfocado */}
      <div className="absolute top-0 left-0 w-full h-[55vh] opacity-20 pointer-events-none overflow-hidden">
        <Image
          src={anime.banner || anime.poster}
          alt=""
          fill
          aria-hidden="true"
          unoptimized
          className="object-cover blur-3xl scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05080f]/40 via-[#05080f]/85 to-[#06080e]" />
      </div>

      {/* PALCO FULL-WIDTH DO VÍDEO + CONTROLES */}
      <div
        className={`container mx-auto px-4 lg:px-8 pt-16 sm:pt-20 pb-24 lg:pb-20 relative z-10 space-y-6 ${
          isTheaterMode ? 'max-w-full px-2 lg:px-4' : ''
        }`}
      >
        {!isTheaterMode && (
          <div className="space-y-3">
            <CloudflareDnsBanner />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Breadcrumbs
                items={[
                  { label: 'Animes', href: '/lista' },
                  { label: anime.title, href: `/anime/${anime.id}` },
                  { label: `Episódio ${currentEp}` },
                ]}
              />
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-[10px] font-black uppercase tracking-widest text-indigo-300">
                Player v2 (Cinema Largo)
              </span>
            </div>
          </div>
        )}

        {/* Vídeo em Largura Total (sem sidebar apertando) */}
        <div className={`space-y-4 ${isLightsOff ? 'relative z-50' : ''}`}>
          {anime.status === 'Em Lançamento' &&
            ((anime.nextAiringEpisode && currentEp >= anime.nextAiringEpisode.episode) ||
              (Number(anime.episodesReleased) > 0 && currentEp > Number(anime.episodesReleased))) && (
              <UnreleasedEpisodeBanner
                currentEp={currentEp}
                episodesReleased={Number(anime.episodesReleased) || 0}
                nextAiringEpisode={anime.nextAiringEpisode}
                onGoToLatest={(ep) => goToEp(ep)}
              />
            )}

          <div className="relative z-10 -mx-4 sm:mx-0 w-[calc(100%+2rem)] sm:w-full aspect-video max-h-[78vh] bg-black rounded-none sm:rounded-2xl overflow-hidden border-y sm:border border-white/10">
            {sources.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950 p-6 text-center">
                <VideoOff className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                <p className="text-slate-400 text-xs font-bold mb-1">
                  Nenhum stream direto disponível para este episódio.
                </p>
              </div>
            ) : !currentUrl ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950 text-slate-400 text-sm">
                <p>Vídeo indisponível neste servidor. Clique em &ldquo;Melhor Player&rdquo; abaixo.</p>
              </div>
            ) : currentSource?.type === 'video' ? (
              <ArtVideoPlayer
                key={iframeKey}
                url={currentUrl}
                title={`${anime.title} - Episódio ${currentEp}`}
                poster={anime.banner || anime.poster}
                onEnded={handleVideoEnded}
                aniskip={aniskip}
                autoPlay={false}
              />
            ) : (
              <iframe
                key={iframeKey}
                src={currentUrl}
                className="absolute inset-0 w-full h-full"
                allowFullScreen
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                data-sb-embed={currentSource?.provider === 'streambetter' ? true : undefined}
                title={`${anime.title} - Episódio ${currentEp}`}
              />
            )}

            {showNextCountdown && (
              <NextEpisodeCountdown
                nextEp={currentEp + 1}
                totalEps={totalEps}
                onProceed={() => goToEp(currentEp + 1)}
                onCancel={() => setShowNextCountdown(false)}
              />
            )}
          </div>

          <PlayerControlsBar
            currentEp={currentEp}
            totalEps={totalEps}
            hasPrev={hasPrev}
            hasNext={hasNext}
            onPrevEp={() => hasPrev && goToEp(currentEp - 1)}
            onNextEp={() => hasNext && goToEp(currentEp + 1)}
            torrentEnabled={false}
            onOpenTorrentModal={() => {}}
            hasActiveTorrent={false}
            onSelectBestPlayer={handleSelectBestPlayer}
            isCheckingBestPlayer={isCheckingBestPlayer}
            sources={sources}
            activeSourceId={currentSource?.id || activeSource}
            onSelectSource={handleSourceChange}
            serverHealth={serverHealth}
            showServerMenu={showServerMenu}
            onToggleServerMenu={() => setShowServerMenu(!showServerMenu)}
            onCloseServerMenu={() => setShowServerMenu(false)}
            audio={audio}
            onAudioChange={setAudio}
            isTheaterMode={isTheaterMode}
            onToggleTheaterMode={() => setIsTheaterMode(!isTheaterMode)}
            isLightsOff={isLightsOff}
            onToggleLightsOff={() => setIsLightsOff(!isLightsOff)}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onOpenReportModal={() => setShowReportModal(true)}
          />
        </div>

        {/* GRID ABAIXO DO VÍDEO: 8 Colunas (TODOS os Dados + Reações + Mangá + Plataformas + Comentários) | 4 Colunas (Lista de Episódios) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={`${sidebarOpen && !isTheaterMode ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-5 min-w-0`}>
            {/* Card Completo do Episódio & Metadados */}
            <div className="bg-slate-900/45 border border-white/10 p-5 md:p-6 rounded-2xl backdrop-blur-sm">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <Link
                  href={`/anime/${anime.id}`}
                  className="hidden md:block relative w-20 h-28 flex-shrink-0 rounded-xl overflow-hidden border border-white/10 hover:border-blue-500/40 transition-all group"
                >
                  <Image
                    src={anime.poster}
                    alt={anime.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                    sizes="80px"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-red-500/10 rounded-md border border-red-500/20 text-red-500 font-black text-[10px] flex-shrink-0">
                      {anime.genres?.some((g) => ['Hentai', 'Ecchi', 'Gore'].includes(g))
                        ? '18+'
                        : anime.genres?.some((g) => ['Psychological', 'Horror', 'Thriller'].includes(g))
                          ? '16+'
                          : anime.genres?.some((g) => ['Action', 'Drama', 'Mecha'].includes(g))
                            ? '14+'
                            : 'Livre'}
                    </span>
                    <Link href={`/anime/${anime.id}`} className="hover:text-blue-400 transition-colors min-w-0">
                      <h1 className="text-lg md:text-xl font-black text-white uppercase tracking-tight leading-tight truncate">
                        {anime.title}
                      </h1>
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <p className="text-sm text-slate-300 font-medium">
                      <span className="text-blue-500 font-black">
                        EP {currentEp.toString().padStart(2, '0')}
                      </span>
                      {epTitle !== `Episódio ${currentEp}` && (
                        <span className="text-slate-400"> — {epTitle}</span>
                      )}
                    </p>

                    {episodeStatus && (
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wider ${
                          episodeStatus === 'filler'
                            ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                            : episodeStatus === 'recap'
                              ? 'bg-slate-700/60 border-slate-500/30 text-slate-300'
                              : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        }`}
                      >
                        {episodeStatus === 'filler'
                          ? 'Filler'
                          : episodeStatus === 'recap'
                            ? 'Recap'
                            : 'Canon'}
                      </span>
                    )}

                    {episodeSynopsis && (
                      <button
                        type="button"
                        onClick={() => setSynopsisForKey((prev) => (prev === episodeKey ? null : episodeKey))}
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-800/80 hover:bg-slate-700 border border-white/10 text-[10px] font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
                      >
                        {showSynopsis ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {showSynopsis ? 'Ocultar sinopse' : 'Revelar sinopse do episódio'}
                      </button>
                    )}
                  </div>

                  {episodeSynopsis && showSynopsis && (
                    <p className="text-xs text-slate-300/90 leading-relaxed bg-slate-950/60 border border-white/5 rounded-xl p-3 mb-3">
                      {episodeSynopsis}
                    </p>
                  )}

                  {aniskip.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {aniskip.map((skip) => (
                        <span
                          key={skip.skipId}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-bold"
                        >
                          <FastForward className="w-3 h-3" />
                          <span>
                            {getSkipLabel(skip.skipType)}: {formatSkipTime(skip.interval.startTime)} –{' '}
                            {formatSkipTime(skip.interval.endTime)}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400">
                    {anime.format && (
                      <span className="px-2 py-1 bg-slate-800/60 rounded-md border border-white/5 text-slate-200">
                        {anime.format}
                      </span>
                    )}
                    {anime.year && anime.year !== '??' && (
                      <span className="px-2 py-1 bg-slate-800/60 rounded-md border border-white/5 text-slate-200">
                        {anime.year}
                      </span>
                    )}
                    <span
                      className={`px-2 py-1 rounded-md border ${
                        anime.status === 'Em Lançamento'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800/60 border-white/5 text-slate-400'
                      }`}
                    >
                      {anime.status}
                    </span>
                    {anime.rating && anime.rating !== 'N/A' && anime.rating !== '0' && (
                      <span className="px-2 py-1 bg-yellow-500/10 rounded-md border border-yellow-500/20 text-yellow-500 flex items-center gap-1.5">
                        <Star className="w-2.5 h-2.5 fill-current" />
                        {anime.rating}%
                      </span>
                    )}
                    {anime.duration && anime.duration !== 'N/A' && (
                      <span className="px-2 py-1 bg-blue-500/10 rounded-md border border-blue-500/20 text-blue-400 flex items-center gap-1.5">
                        <Clock className="w-2.5 h-2.5" />
                        {anime.duration}
                      </span>
                    )}
                    {anime.source && anime.source !== 'N/A' && (
                      <span className="px-2 py-1 bg-indigo-500/10 rounded-md border border-indigo-500/20 text-indigo-400 flex items-center gap-1.5">
                        <BookOpen className="w-2.5 h-2.5" />
                        {anime.source}
                      </span>
                    )}
                    {tmdbId && (
                      <span className="px-2 py-1 bg-slate-800/60 rounded-md border border-white/5 text-slate-500 text-[8px]">
                        TMDB {tmdbId}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Reações Rápidas */}
            <EpisodeReactions animeId={anime.id} episode={currentEp} />

            {/* Continue no Mangá */}
            {currentEp >= totalEps && anime.adaptations && anime.adaptations.length > 0 && (
              <div className="bg-slate-900/45 border border-indigo-500/20 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center flex-shrink-0 text-indigo-300">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-300">
                      Último episódio disponível • Continue no Mangá
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-white truncate">
                      {anime.adaptations[0].title}
                      {anime.adaptations[0].chapters ? ` (${anime.adaptations[0].chapters} capítulos)` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href={`https://mangadex.org/search?q=${encodeURIComponent(anime.adaptations[0].title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black uppercase tracking-wider transition-colors"
                  >
                    Ler no MangaDex
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={`https://anilist.co/manga/${anime.adaptations[0].id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-white/10 text-slate-200 text-[11px] font-bold transition-colors"
                  >
                    AniList
                  </a>
                </div>
              </div>
            )}

            {/* Plataformas Oficiais */}
            {anime.externalLinks && anime.externalLinks.filter((l) => l.type === 'STREAMING').length > 0 && (
              <div className="bg-slate-900/30 border border-white/10 rounded-2xl p-4 space-y-3">
                <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-300">
                  <Gem className="w-3.5 h-3.5 text-blue-400" />
                  Plataformas Oficiais
                </p>
                <div className="flex flex-wrap gap-2">
                  {anime.externalLinks
                    .filter((link) => link.type === 'STREAMING')
                    .map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 bg-slate-800/60 hover:bg-blue-600/15 border border-white/10 hover:border-blue-500/35 text-[10px] font-bold text-slate-300 hover:text-white rounded-xl flex items-center gap-2 transition-colors"
                      >
                        <Image
                          src={
                            link.icon ||
                            `https://www.google.com/s2/favicons?domain=${new URL(link.url).hostname}&sz=32`
                          }
                          alt={link.site}
                          width={16}
                          height={16}
                          unoptimized
                          className="rounded"
                        />
                        {link.site}
                        <ExternalLink className="w-2.5 h-2.5 opacity-40" />
                      </a>
                    ))}
                </div>
              </div>
            )}

            <AdBanner slot={ADSENSE_SLOTS.playerBelow} format="horizontal" />

            <CommentsSection
              term={`anime-${anime.id}-ep-${currentEp}`}
              title={`${anime.title} — Episódio ${currentEp}`}
            />
          </div>

          {/* Coluna Direita (4 Colunas): Lista de Episódios Completa */}
          {sidebarOpen && !isTheaterMode && (
            <div className="lg:col-span-4 min-w-0">
              <EpisodeSidebar anime={anime} currentEp={currentEp} totalEps={totalEps} id={id} />
            </div>
          )}
        </div>
      </div>

      <ReportEpisodeModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        animeId={Number(anime.id)}
        animeTitle={anime.title}
        episode={currentEp}
        activeSourceId={activeSource}
      />
    </div>
  );
}
