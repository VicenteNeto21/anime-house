'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import { useHotkeys } from 'react-hotkeys-hook';
import { toast } from 'sonner';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { Anime, AniListAPI, TMDBAPI } from '@/lib/api';
import { getEmbedSources, getMovieEmbedSources, EmbedSource, AudioOption } from '@/lib/embeds';
import { WatchHistory } from '@/lib/history';
import { translateEpisodeTitle } from '@/lib/episodeTitles';
import { AniSkipAPI, SkipTime } from '@/lib/aniskip';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import TorrentModal from '@/components/player/TorrentModal';
import PlayerControlsBar from '@/components/player/PlayerControlsBar';
import CloudflareDnsBanner from '@/components/player/CloudflareDnsBanner';
import EpisodeReactions from '@/components/player/EpisodeReactions';
import EpisodeSidebar from '@/components/player/EpisodeSidebar';
import NextEpisodeCountdown from '@/components/player/NextEpisodeCountdown';
import ReportEpisodeModal from '@/components/player/ReportEpisodeModal';
import UnreleasedEpisodeBanner from '@/components/player/UnreleasedEpisodeBanner';
import CommentsSection from '@/components/comments/CommentsSection';
import AdBanner from '@/components/ads/AdBanner';
import { ADSENSE_SLOTS } from '@/lib/adsense';
import {
  Star,
  Clock,
  BookOpen,
  Gem,
  ExternalLink,
  ChevronDown,
  VideoOff,
  Eye,
  EyeOff,
  FastForward,
} from 'lucide-react';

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

const WebtorPlayer = dynamic(() => import('@/components/player/WebtorPlayer'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black">
      <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-indigo-400 text-xs font-bold uppercase tracking-widest animate-pulse">
        Conectando Rede Webtor...
      </p>
    </div>
  ),
});

const IS_TORRENT_ENABLED =
  process.env.NODE_ENV === 'development' ||
  process.env.NEXT_PUBLIC_ENABLE_TORRENT === 'true';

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

export interface PlayerClientProps {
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

export default function PlayerClient({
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
}: PlayerClientProps) {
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
  const [activeSource, setActiveSource] = useState<string>(
    rememberedServer || (preferredServer === 'auto' ? 'streambetter' : preferredServer)
  );
  const [showSynopsis, setShowSynopsis] = useState(false);
  const [audio, setAudio] = useState<AudioOption>(preferredAudio);
  const [showServerMenu, setShowServerMenu] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [isLightsOff, setIsLightsOff] = useState(false);
  const [showNextCountdown, setShowNextCountdown] = useState(false);
  const [showTorrentModal, setShowTorrentModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [webtorMagnet, setWebtorMagnet] = useState<string | null>(null);
  const [isCheckingBestPlayer, setIsCheckingBestPlayer] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const triedBestPlayersRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    triedBestPlayersRef.current.clear();
    setShowSynopsis(false);
  }, [id, currentEp]);

  useEffect(() => {
    const saved = lastServerByAnime[String(initialAnime.id)];
    if (saved && saved !== 'webtor') {
      setActiveSource(saved);
    }
  }, [initialAnime.id, lastServerByAnime]);

  // 1. Enriquecer títulos e thumbnails dos episódios sem bloquear o player
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/anizip?anilistId=${initialAnime.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          zipData: {
            episodes?: Array<{ episodeNumber: number; title: string; thumbnail?: string }>;
          } | null
        ) => {
          const zipEps = zipData?.episodes;
          if (cancelled || !zipEps || zipEps.length === 0) return;

          setAnime((prev) => {
            const total =
              Number(prev.episodesReleased) || Number(prev.episodes) || zipEps.length;
            const merged = Array.from({ length: total }, (_, i) => {
              const epNum = i + 1;
              const existing = prev.streamingEpisodes?.[i];
              const zip = zipEps.find((z) => z.episodeNumber === epNum);
              return {
                title: zip?.title
                  ? `Episode ${epNum} - ${zip.title}`
                  : existing?.title || `Episódio ${epNum}`,
                thumbnail: existing?.thumbnail || zip?.thumbnail || '',
                url: existing?.url || '',
              };
            });
            return { ...prev, streamingEpisodes: merged };
          });
        }
      )
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [initialAnime.id]);

  // 2. Fallback de busca TMDB apenas quando não veio mapeado do servidor
  useEffect(() => {
    if (tmdbId) return;
    let cancelled = false;

    const findTmdbFallback = async () => {
      const titles = [anime.titleRomaji, anime.titleEnglish, anime.title].filter(
        Boolean
      ) as string[];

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

  // 3. Fontes de streaming calculadas diretamente (sem waterfall)
  const effectiveSlug = useMemo(
    () => slug || AniListAPI.slugify(anime.titleRomaji || anime.titleEnglish || anime.title),
    [slug, anime.titleRomaji, anime.titleEnglish, anime.title]
  );

  const isMovie =
    anime.format?.toUpperCase() === 'MOVIE' ||
    anime.format?.toLowerCase().includes('filme');

  const sources = useMemo(() => {
    return isMovie
      ? getMovieEmbedSources(
          tmdbId || '',
          audio,
          effectiveSlug,
          imdbId || undefined,
          anime.id,
          anime.malId || undefined
        )
      : getEmbedSources(
          tmdbId || '',
          tmdbSeason,
          currentEp,
          audio,
          effectiveSlug,
          imdbId || undefined,
          anime.id,
          anime.malId || undefined
        );
  }, [isMovie, tmdbId, imdbId, tmdbSeason, currentEp, audio, effectiveSlug, anime.id, anime.malId]);

  const displaySources: EmbedSource[] = useMemo(
    () =>
      IS_TORRENT_ENABLED && webtorMagnet
        ? [
            ...sources,
            {
              id: 'webtor',
              name: 'Webtor (Torrent P2P)',
              provider: 'webtor',
              audioLabel: audio === 'dub' ? 'DUB' : 'LEG',
              type: 'iframe',
              url: webtorMagnet,
            },
          ]
        : sources,
    [sources, webtorMagnet, audio]
  );

  const currentSource = displaySources.find((s) => s.id === activeSource) || displaySources[0];
  const currentUrl = currentSource?.url;

  // 4. Salvar histórico de exibição
  useEffect(() => {
    if (!tmdbId && !anime.id) return;
    WatchHistory.save(
      { id: anime.id, title: anime.title, poster: anime.poster, format: anime.format },
      currentEp
    );
  }, [anime.id, anime.title, anime.poster, anime.format, currentEp, tmdbId]);

  // 5. Sincronizar progresso AniList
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

  // 6.5 Termômetro de Servidores (reportes 24h)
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

  // 6. AniSkip com initialData vindo do servidor
  const { data: aniskip = initialAniskip } = useQuery<SkipTime[]>({
    queryKey: ['aniskip', anime.malId, currentEp],
    initialData: initialAniskip,
    enabled: Boolean(anime.malId) && initialAniskip.length === 0,
    staleTime: 24 * 60 * 60 * 1000,
    queryFn: () => AniSkipAPI.getSkipTimes(anime.malId!, currentEp),
  });

  const totalEps = Number(anime.episodesReleased) || Number(anime.episodes) || currentEp;
  const hasPrev = currentEp > 1;
  const hasNext = currentEp < totalEps;

  const goToEp = useCallback(
    (ep: number) => {
      setShowNextCountdown(false);
      router.push(`/player/${id}/${ep}`);
    },
    [id, router]
  );

  const hotkeysEnabled = !showTorrentModal && !showReportModal;
  useHotkeys(
    'n',
    () => {
      if (hasNext) goToEp(currentEp + 1);
    },
    { enabled: hotkeysEnabled },
    [hasNext, currentEp, goToEp]
  );
  useHotkeys(
    'p',
    () => {
      if (hasPrev) goToEp(currentEp - 1);
    },
    { enabled: hotkeysEnabled },
    [hasPrev, currentEp, goToEp]
  );
  useHotkeys('l', () => setIsLightsOff((prev) => !prev), { enabled: hotkeysEnabled });
  useHotkeys(
    't',
    () => setIsTheaterMode(!isTheaterMode),
    { enabled: hotkeysEnabled },
    [isTheaterMode, setIsTheaterMode]
  );
  useHotkeys(
    'b',
    () => setSidebarOpen(!sidebarOpen),
    { enabled: hotkeysEnabled },
    [sidebarOpen, setSidebarOpen]
  );
  useHotkeys('escape', () => setIsLightsOff(false), { enabled: hotkeysEnabled });

  const handleVideoEnded = useCallback(() => {
    if (hasNext) {
      setShowNextCountdown(true);
    }
  }, [hasNext]);

  // 7. StreamBetter postMessage listener
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://streambetter.lat' &&
        event.origin !== 'https://streambetter.shop'
      ) {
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
    const source = displaySources.find((s) => s.id === sourceId);
    if (!source) return;
    setActiveSource(sourceId);
    if (sourceId !== 'webtor') {
      setAnimeServer(anime.id, sourceId);
    }
    setShowServerMenu(false);
    setIframeKey((prev) => prev + 1);
  };

  const handleSelectBestPlayer = async () => {
    if (displaySources.length === 0 || isCheckingBestPlayer) return;
    setIsCheckingBestPlayer(true);

    try {
      const currentId = currentSource?.id || activeSource;
      triedBestPlayersRef.current.add(currentId);

      const healthScore = (id: string) => {
        const h = serverHealth[id];
        return h === 'red' ? 2 : h === 'yellow' ? 1 : 0;
      };

      const ordered = [...displaySources].sort((a, b) => {
        const hDiff = healthScore(a.id) - healthScore(b.id);
        if (hDiff !== 0) return hDiff;
        const idxA = BEST_PLAYER_ORDER.indexOf(a.id);
        const idxB = BEST_PLAYER_ORDER.indexOf(b.id);
        return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
      });

      // Se houver tmdbId e EmbedPlay ainda não foi tentado, verifica disponibilidade real primeiro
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
                setActiveSource(embedPlaySource.id);
                setAnimeServer(anime.id, embedPlaySource.id);
                setShowServerMenu(false);
                setIframeKey((prev) => prev + 1);
                toast.success(`Abrindo no melhor player: ${embedPlaySource.name}`);
                return;
              }
            }
          } catch {
            // Segue para o próximo servidor da fila
          }
          triedBestPlayersRef.current.add('embedplay');
        }
      }

      let candidates = ordered.filter(
        (s) => s.id !== currentId && s.id !== 'webtor' && !triedBestPlayersRef.current.has(s.id)
      );
      if (candidates.length === 0) {
        triedBestPlayersRef.current.clear();
        triedBestPlayersRef.current.add(currentId);
        candidates = ordered.filter((s) => s.id !== currentId && s.id !== 'webtor');
      }

      const nextBest = candidates[0] || ordered[0];
      if (nextBest && nextBest.id !== currentId) {
        triedBestPlayersRef.current.add(nextBest.id);
        setActiveSource(nextBest.id);
        setAnimeServer(anime.id, nextBest.id);
        setShowServerMenu(false);
        setIframeKey((prev) => prev + 1);
        toast.info(`Alternado para: ${nextBest.name}`);
      } else {
        toast.info('Você já está no melhor servidor disponível para este episódio.');
      }
    } finally {
      setIsCheckingBestPlayer(false);
    }
  };

  const epData = anime.streamingEpisodes?.find((e) => {
    const num = parseInt(e.title.replace(/\D/g, ''), 10);
    return num === currentEp;
  });
  const epTitle = epData?.title ? translateEpisodeTitle(epData.title) : `Episódio ${currentEp}`;

  return (
    <div className="flex flex-col min-h-screen bg-[#06080e]">
      {isLightsOff && (
        <div
          onClick={() => setIsLightsOff(false)}
          className="fixed inset-0 bg-black/90 z-40 transition-opacity cursor-pointer"
          aria-label="Acender luzes"
        />
      )}

      {/* Background Banner */}
      <div className="absolute top-0 left-0 w-full h-[45vh] opacity-15 pointer-events-none overflow-hidden">
        <Image
          src={anime.banner || anime.poster}
          alt=""
          fill
          aria-hidden="true"
          unoptimized
          className="object-cover blur-3xl scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05080f]/50 via-[#05080f]/90 to-[#05080f]" />
      </div>

      <div
        className={`container mx-auto px-4 lg:px-8 pt-16 sm:pt-20 pb-24 lg:pb-20 relative z-10 transition-all ${
          isTheaterMode ? 'max-w-full px-2 lg:px-4' : ''
        }`}
      >
        {!isTheaterMode && (
          <div className="mb-4">
            <CloudflareDnsBanner />
          </div>
        )}

        {!isTheaterMode && (
          <Breadcrumbs
            items={[
              { label: 'Animes', href: '/lista' },
              { label: anime.title, href: `/anime/${anime.id}` },
              { label: `Episódio ${currentEp}` },
            ]}
          />
        )}

        <div className={`mt-4 flex flex-col ${isTheaterMode ? '' : 'lg:flex-row'} gap-6`}>
          <div className={`flex-1 min-w-0 flex flex-col gap-4 ${isLightsOff ? 'relative z-50' : ''}`}>
            {anime.status === 'Em Lançamento' &&
              ((anime.nextAiringEpisode && currentEp >= anime.nextAiringEpisode.episode) ||
                (Number(anime.episodesReleased) > 0 &&
                  currentEp > Number(anime.episodesReleased))) && (
                <UnreleasedEpisodeBanner
                  currentEp={currentEp}
                  episodesReleased={Number(anime.episodesReleased) || 0}
                  nextAiringEpisode={anime.nextAiringEpisode}
                  onGoToLatest={(ep) => goToEp(ep)}
                />
              )}

            {/* Player Container */}
            <div className="relative z-10 -mx-4 sm:mx-0 w-[calc(100%+2rem)] sm:w-full aspect-video bg-black rounded-none sm:rounded-2xl overflow-hidden border-y sm:border border-white/10 group">
              {displaySources.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950 p-6 text-center">
                  <VideoOff className="w-8 h-8 text-slate-700 mx-auto mb-2" />
                  <p className="text-slate-400 text-xs font-bold mb-1">
                    Nenhum stream direto disponível para este episódio.
                  </p>
                  <p className="text-slate-600 text-[10px]">
                    {IS_TORRENT_ENABLED
                      ? 'Use o botão de busca por Torrent ou tente novamente em instantes.'
                      : 'Tente outro servidor abaixo ou reporte este episódio.'}
                  </p>
                </div>
              ) : !currentUrl ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950 text-slate-400 text-sm">
                  <p>
                    {IS_TORRENT_ENABLED
                      ? 'Vídeo indisponível neste momento. Por favor, tente via Torrent.'
                      : 'Vídeo indisponível neste servidor. Clique em "Melhor Player" abaixo.'}
                  </p>
                </div>
              ) : IS_TORRENT_ENABLED && activeSource === 'webtor' && webtorMagnet ? (
                <WebtorPlayer
                  magnet={webtorMagnet}
                  title={`${anime.title} - Episódio ${currentEp}`}
                  poster={anime.banner || anime.poster}
                />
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
                  ref={iframeRef}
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
              torrentEnabled={IS_TORRENT_ENABLED}
              onOpenTorrentModal={() => setShowTorrentModal(true)}
              hasActiveTorrent={Boolean(IS_TORRENT_ENABLED && webtorMagnet && activeSource === 'webtor')}
              onSelectBestPlayer={handleSelectBestPlayer}
              isCheckingBestPlayer={isCheckingBestPlayer}
              sources={displaySources}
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

            {/* Episode Title & Metadata Card */}
            <div className="bg-slate-900/40 border border-white/5 p-5 md:p-6 rounded-2xl backdrop-blur-sm">
              <div className="flex flex-col md:flex-row md:items-start gap-4">
                <Link
                  href={`/anime/${anime.id}`}
                  className="hidden md:block relative w-16 h-24 flex-shrink-0 rounded-xl overflow-hidden border border-white/5 hover:border-blue-500/40 transition-all group"
                >
                  <Image
                    src={anime.poster}
                    alt={anime.title}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform"
                    sizes="64px"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-red-500/10 rounded-md border border-red-500/20 text-red-500 font-black text-[10px] flex-shrink-0">
                      {anime.genres?.some((g) => ['Hentai', 'Ecchi', 'Gore'].includes(g))
                        ? '18+'
                        : anime.genres?.some((g) =>
                              ['Psychological', 'Horror', 'Thriller'].includes(g)
                            )
                          ? '16+'
                          : anime.genres?.some((g) => ['Action', 'Drama', 'Mecha'].includes(g))
                            ? '14+'
                            : 'Livre'}
                    </span>
                    <Link
                      href={`/anime/${anime.id}`}
                      className="hover:text-blue-400 transition-colors min-w-0"
                    >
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
                        onClick={() => setShowSynopsis((prev) => !prev)}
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
                      <span className="px-2 py-1 bg-slate-800/50 rounded-md border border-white/5 text-slate-200">
                        {anime.format}
                      </span>
                    )}

                    {anime.year && anime.year !== '??' && (
                      <span className="px-2 py-1 bg-slate-800/50 rounded-md border border-white/5 text-slate-200">
                        {anime.year}
                      </span>
                    )}

                    <span
                      className={`px-2 py-1 rounded-md border ${
                        anime.status === 'Em Lançamento'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800/50 border-white/5 text-slate-400'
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
                      <span className="px-2 py-1 bg-slate-800/50 rounded-md border border-white/5 text-slate-500 text-[8px]">
                        TMDB {tmdbId}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <EpisodeReactions animeId={anime.id} episode={currentEp} />

            {currentEp >= totalEps &&
              anime.adaptations &&
              anime.adaptations.length > 0 && (
                <div className="bg-slate-900/40 border border-indigo-500/20 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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
                        {anime.adaptations[0].chapters
                          ? ` (${anime.adaptations[0].chapters} capítulos)`
                          : ''}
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

            <AdBanner slot={ADSENSE_SLOTS.playerBelow} format="horizontal" />

            {anime.externalLinks &&
              anime.externalLinks.filter((l) => l.type === 'STREAMING').length > 0 && (
                <details className="bg-slate-900/20 border border-white/5 rounded-2xl overflow-hidden group">
                  <summary className="flex items-center gap-3 px-5 py-3 cursor-pointer text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">
                    <Gem className="w-3.5 h-3.5 text-blue-500/60" />
                    Plataformas Oficiais
                    <ChevronDown className="w-2.5 h-2.5 ml-auto transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-4 flex flex-wrap gap-2">
                    {anime.externalLinks
                      .filter((link) => link.type === 'STREAMING')
                      .map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-slate-800/50 hover:bg-blue-600/10 border border-white/5 hover:border-blue-500/30 text-[9px] font-bold text-slate-400 hover:text-white rounded-xl flex items-center gap-2 transition-all"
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
                </details>
              )}

            <div className={`${isTheaterMode ? '' : 'lg:hidden'}`}>
              <EpisodeSidebar anime={anime} currentEp={currentEp} totalEps={totalEps} id={id} />
            </div>

            <CommentsSection
              term={`anime-${anime.id}-ep-${currentEp}`}
              title={`Comentários — Episódio ${currentEp}`}
            />
          </div>

          {sidebarOpen && !isTheaterMode && (
            <div className="hidden lg:block w-80 xl:w-96 flex-shrink-0">
              <EpisodeSidebar anime={anime} currentEp={currentEp} totalEps={totalEps} id={id} />
            </div>
          )}
        </div>
      </div>

      {IS_TORRENT_ENABLED && (
        <TorrentModal
          isOpen={showTorrentModal}
          onClose={() => setShowTorrentModal(false)}
          defaultQuery={`${anime.title} ${currentEp.toString().padStart(2, '0')}`}
          onSelectMagnet={(magnetUrl) => {
            setWebtorMagnet(magnetUrl);
            setActiveSource('webtor');
          }}
          animeTitles={{
            english: anime.titleEnglish,
            romaji: anime.titleRomaji,
            native: anime.titleNative,
          }}
          currentEp={currentEp}
        />
      )}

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
