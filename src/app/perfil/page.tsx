'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { toast } from 'sonner';
import { AniListAPI } from '@/lib/api';
import { ButtonLink } from '@/components/ui/Button';
import SegmentedControl from '@/components/ui/SegmentedControl';
import ActivityHeatmap, { type ActivityHistoryItem } from '@/components/profile/ActivityHeatmap';
import ProfileAchievements from '@/components/profile/ProfileAchievements';
import {
  Tv,
  Film,
  Star,
  Clock,
  LogOut,
  Settings,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  BookMarked,
  UserX,
  Heart,
  Search,
  X,
  Download,
  ExternalLink,
} from 'lucide-react';

interface GenreStat {
  genre: string;
  count: number;
}

interface StudioStat {
  studio?: { name?: string };
  count: number;
}

interface ScoreStat {
  score: number;
  count: number;
}

interface FavoriteChar {
  id: number;
  name: { full: string };
  image: { large: string };
}

interface FavoriteAnime {
  id: number;
  title: { romaji?: string; english?: string };
  coverImage: { large: string };
}

interface ProfileUser {
  id?: number;
  name: string;
  avatar: { large: string };
  bannerImage?: string | null;
  isGoogleOnly?: boolean;
  statistics?: {
    anime?: {
      count?: number;
      minutesWatched?: number;
      episodesWatched?: number;
      meanScore?: number;
      genres?: GenreStat[];
      studios?: StudioStat[];
      scores?: ScoreStat[];
    };
  };
  favourites?: {
    anime?: {
      nodes?: FavoriteAnime[];
    };
    characters?: {
      nodes?: FavoriteChar[];
    };
  };
  stats?: {
    activityHistory?: ActivityHistoryItem[];
  };
}

interface MediaListEntry {
  id: number;
  progress: number;
  score?: number;
  media: {
    id: number;
    title: { romaji?: string; english?: string };
    coverImage: { large: string };
    episodes?: number | null;
    format?: string;
    averageScore?: number | null;
    status?: string;
  };
}

interface MediaListGroup {
  name: string;
  status: string;
  entries: MediaListEntry[];
}

const GENRE_MAP: Record<string, { label: string; color: string }> = {
  Action: { label: 'Ação', color: 'bg-rose-500' },
  Adventure: { label: 'Aventura', color: 'bg-amber-500' },
  Comedy: { label: 'Comédia', color: 'bg-yellow-400' },
  Drama: { label: 'Drama', color: 'bg-purple-500' },
  Ecchi: { label: 'Ecchi', color: 'bg-pink-400' },
  Fantasy: { label: 'Fantasia', color: 'bg-indigo-500' },
  Horror: { label: 'Terror', color: 'bg-slate-600' },
  'Mahou Shoujo': { label: 'Garota Mágica', color: 'bg-pink-300' },
  Mecha: { label: 'Mecha', color: 'bg-cyan-500' },
  Music: { label: 'Música', color: 'bg-emerald-400' },
  Mystery: { label: 'Mistério', color: 'bg-violet-500' },
  Psychological: { label: 'Psicológico', color: 'bg-zinc-500' },
  Romance: { label: 'Romance', color: 'bg-rose-400' },
  'Sci-Fi': { label: 'Ficção Científica', color: 'bg-blue-400' },
  'Slice of Life': { label: 'Cotidiano', color: 'bg-teal-400' },
  Sports: { label: 'Esportes', color: 'bg-orange-500' },
  Supernatural: { label: 'Sobrenatural', color: 'bg-indigo-400' },
  Thriller: { label: 'Suspense', color: 'bg-red-500' },
};

const LIST_TABS = [
  { id: 'CURRENT', label: 'Assistindo' },
  { id: 'PLANNING', label: 'Na Fila' },
  { id: 'COMPLETED', label: 'Completos' },
  { id: 'PAUSED', label: 'Pausados' },
  { id: 'DROPPED', label: 'Desisti' },
  { id: 'REPEATING', label: 'Reassistindo' },
];

export default function ProfilePage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [user, setUser] = useState<ProfileUser | null>(null);
  const [animeList, setAnimeList] = useState<MediaListGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<'library' | 'stats'>('library');
  const [activeTab, setActiveTab] = useState('CURRENT');
  const [libraryQuery, setLibraryQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 12;

  const getSessionToken = useCallback(() => {
    const provider = (session as { provider?: string } | null)?.provider;
    const sessionToken =
      provider === 'anilist'
        ? (session as { accessToken?: string } | null)?.accessToken
        : null;
    return (
      sessionToken ||
      (typeof window !== 'undefined' ? localStorage.getItem('anilist_token') : null)
    );
  }, [session]);

  const fetchProfileData = useCallback(async () => {
    const token = getSessionToken();

    if (!token && status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (!token && session?.user) {
      setUser({
        name: session.user.name || 'Visitante',
        avatar: {
          large:
            session.user.image ||
            'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
        },
        bannerImage: null,
        isGoogleOnly: true,
        statistics: {
          anime: { count: 0, episodesWatched: 0, meanScore: 0, minutesWatched: 0 },
        },
      });
      setLoading(false);
      return;
    }

    if (!token) return;

    setLoading(true);

    const userGql = `
      query {
        Viewer {
          id
          name
          avatar { large }
          bannerImage
          statistics {
            anime {
              count
              minutesWatched
              episodesWatched
              meanScore
              genres(sort: COUNT_DESC, limit: 8) {
                genre
                count
              }
              studios(sort: COUNT_DESC, limit: 6) {
                studio { name }
                count
              }
              scores {
                score
                count
              }
            }
          }
          favourites {
            anime(perPage: 12) {
              nodes {
                id
                title { romaji english }
                coverImage { large }
              }
            }
            characters {
              nodes {
                id
                name { full }
                image { large }
              }
            }
          }
          stats {
            activityHistory {
              date
              amount
              level
            }
          }
        }
      }
    `;

    try {
      const userData = await AniListAPI.query(userGql, {}, token);
      if (userData?.Viewer) {
        setUser(userData.Viewer as ProfileUser);

        const listGql = `
          query ($userId: Int) {
            MediaListCollection(userId: $userId, type: ANIME, sort: UPDATED_TIME_DESC) {
              lists {
                name
                status
                entries {
                  id
                  progress
                  score
                  media {
                    id
                    title { romaji english }
                    coverImage { large }
                    episodes
                    format
                    averageScore
                    status
                  }
                }
              }
            }
          }
        `;

        const listData = await AniListAPI.query(
          listGql,
          { userId: userData.Viewer.id },
          token,
          true
        );
        if (listData?.MediaListCollection?.lists) {
          setAnimeList(listData.MediaListCollection.lists as MediaListGroup[]);
        }
      } else {
        localStorage.removeItem('anilist_token');
        localStorage.removeItem('anilist_user');
        router.push('/login');
      }
    } catch (err) {
      console.error('Erro ao carregar perfil:', err);
    } finally {
      setLoading(false);
    }
  }, [getSessionToken, status, session, router]);

  useEffect(() => {
    if (status !== 'loading') {
      queueMicrotask(() => {
        fetchProfileData();
      });
    }
  }, [status, fetchProfileData]);

  const handleUpdateProgress = async (
    mediaId: number,
    currentProgress: number,
    delta: number,
    entryId?: number
  ) => {
    const token = getSessionToken();
    const newProgress = currentProgress + delta;
    if (!token || updatingId || newProgress < 0) return;

    setUpdatingId(mediaId);
    try {
      const data = await AniListAPI.saveMediaListEntry(
        mediaId,
        activeTab,
        newProgress,
        token,
        undefined,
        entryId
      );
      if (data?.SaveMediaListEntry) {
        setAnimeList((prev) =>
          prev.map((group) => ({
            ...group,
            entries: group.entries.map((entry) =>
              entry.media.id === mediaId
                ? { ...entry, progress: data.SaveMediaListEntry.progress }
                : entry
            ),
          }))
        );
        toast.success(`Progresso atualizado para Ep ${data.SaveMediaListEntry.progress}!`);
      }
    } catch (err) {
      console.error('Erro ao atualizar progresso:', err);
      toast.error('Erro ao atualizar episódio na AniList.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateScore = async (
    mediaId: number,
    currentProgress: number,
    newScore: number,
    entryId?: number
  ) => {
    const token = getSessionToken();
    if (!token || updatingId) return;

    setUpdatingId(mediaId);
    try {
      const data = await AniListAPI.saveMediaListEntry(
        mediaId,
        activeTab,
        currentProgress,
        token,
        newScore,
        entryId
      );
      if (data?.SaveMediaListEntry) {
        setAnimeList((prev) =>
          prev.map((group) => ({
            ...group,
            entries: group.entries.map((entry) =>
              entry.media.id === mediaId
                ? { ...entry, score: newScore }
                : entry
            ),
          }))
        );
        toast.success(newScore > 0 ? `Nota ${newScore} salva na AniList!` : 'Nota removida!');
      }
    } catch (err) {
      console.error('Erro ao atualizar nota:', err);
      toast.error('Erro ao salvar nota na AniList.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportList = (format: 'json' | 'csv') => {
    const rows = animeList.flatMap((group) =>
      group.entries.map((entry) => ({
        status: group.status,
        id: entry.media.id,
        title: entry.media.title.english || entry.media.title.romaji || 'Anime',
        progress: entry.progress,
        episodes: entry.media.episodes || '',
        score: entry.score || 0,
      }))
    );

    let content = '';
    let mime = 'application/json;charset=utf-8;';

    if (format === 'json') {
      content = JSON.stringify(rows, null, 2);
    } else {
      mime = 'text/csv;charset=utf-8;';
      const header = 'Status,ID,Titulo,Progresso,Episodios,Nota\n';
      const body = rows
        .map(
          (r) =>
            `"${r.status}",${r.id},"${String(r.title).replace(/"/g, '""')}",${r.progress},${r.episodes},${r.score}`
        )
        .join('\n');
      content = header + body;
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `anime-house-lista.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Lista exportada em ${format.toUpperCase()}!`);
  };

  const handleLogout = async () => {
    localStorage.removeItem('anilist_token');
    localStorage.removeItem('anilist_user');
    await signOut({ callbackUrl: '/' });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 pt-24 pb-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-6xl space-y-6 animate-pulse">
          <div className="h-36 rounded-3xl bg-slate-900/70 border border-white/5" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-900/70 border border-white/5" />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-2xl bg-slate-900/70 border border-white/5" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center mb-5">
          <UserX className="w-7 h-7 text-slate-400" />
        </div>
        <h1 className="text-xl font-black text-white uppercase tracking-tight mb-2">
          Sessão expirada
        </h1>
        <p className="text-sm text-slate-400 max-w-xs mb-6">
          Não foi possível carregar os dados da sua conta. Faça login novamente para continuar.
        </p>
        <ButtonLink href="/login" variant="primary" size="lg">
          Fazer Login
        </ButtonLink>
      </main>
    );
  }

  const rawTabEntries = animeList.find((l) => l.status === activeTab)?.entries || [];
  const normalizedQuery = libraryQuery.trim().toLowerCase();
  const fullList = normalizedQuery
    ? rawTabEntries.filter((entry) => {
        const romaji = entry.media.title.romaji?.toLowerCase() || '';
        const english = entry.media.title.english?.toLowerCase() || '';
        return romaji.includes(normalizedQuery) || english.includes(normalizedQuery);
      })
    : rawTabEntries;
  const totalPages = Math.max(1, Math.ceil(fullList.length / itemsPerPage));
  const currentList = fullList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const stats = user.statistics?.anime;
  const totalDays = ((stats?.minutesWatched || 0) / 1440).toFixed(1);

  return (
    <main className="min-h-screen bg-slate-950 pb-20">
      {/* Banner sutil */}
      <div className="relative h-48 sm:h-60 w-full overflow-hidden">
        {user.bannerImage ? (
          <Image
            src={user.bannerImage}
            alt="Banner do perfil"
            fill
            priority
            className="object-cover opacity-35"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-950/60 via-slate-900 to-slate-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
      </div>

      <div className="container mx-auto px-4 lg:px-8 max-w-6xl -mt-20 relative z-10 space-y-8">
        {/* Card de Boas-vindas / Cabeçalho */}
        <section className="bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-white/15 bg-slate-800 shrink-0">
              <Image
                src={user.avatar.large}
                alt={user.name}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>

            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-blue-600/15 border border-blue-500/20 text-[10px] font-bold uppercase tracking-widest text-blue-400 mb-2">
                {user.isGoogleOnly ? 'Conta Google' : 'AniList Sincronizado'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Olá, {user.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                {user.isGoogleOnly
                  ? 'Conecte sua conta AniList para sincronizar sua biblioteca automaticamente.'
                  : 'Bem-vindo de volta ao seu espaço no Anime House.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
            {!user.isGoogleOnly && (
              <a
                href={`https://anilist.co/user/${encodeURIComponent(user.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold uppercase tracking-wider text-slate-200 transition-colors"
              >
                <span>AniList</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            <ButtonLink href="/configuracoes" variant="secondary" size="sm">
              <Settings className="w-3.5 h-3.5" />
              <span>Configurações</span>
            </ButtonLink>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-[11px] font-bold uppercase tracking-wider text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </section>

        {/* 4 Métricas Principais */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Animes na Lista', value: stats?.count || 0, icon: Tv, color: 'text-blue-400' },
            { label: 'Episódios Vistos', value: stats?.episodesWatched || 0, icon: Film, color: 'text-emerald-400' },
            { label: 'Nota Média', value: `${stats?.meanScore || 0}%`, icon: Star, color: 'text-amber-400' },
            { label: 'Tempo Assistido', value: `${totalDays} dias`, icon: Clock, color: 'text-rose-400' },
          ].map((item) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.label}
                className="bg-slate-900/50 border border-white/5 rounded-2xl p-5 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center shrink-0">
                  <IconComp className={`w-4 h-4 ${item.color}`} />
                </div>
                <div>
                  <p className="text-xl font-black text-white leading-none">{item.value}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1.5">
                    {item.label}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* Seletor Principal: Biblioteca vs Estatísticas */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <SegmentedControl
            value={section}
            onChange={setSection}
            options={[
              { value: 'library', label: 'Minha Biblioteca', icon: <BookMarked className="w-3.5 h-3.5" /> },
              { value: 'stats', label: 'Estatísticas & DNA', icon: <BarChart3 className="w-3.5 h-3.5" /> },
            ]}
          />

          {section === 'library' && !user.isGoogleOnly && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {LIST_TABS.map((tab) => {
                const count = animeList.find((l) => l.status === tab.id)?.entries.length || 0;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer border ${
                      isActive
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-slate-900 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab.label} <span className="opacity-70 ml-1">({count})</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Conteúdo da Aba: Biblioteca */}
        {section === 'library' && (
          <section className="space-y-5">
            {!user.isGoogleOnly && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 w-full sm:w-80 bg-slate-900 border border-white/10 focus-within:border-blue-500 rounded-xl px-3.5 transition-colors">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={libraryQuery}
                    onChange={(e) => {
                      setLibraryQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Buscar na minha lista..."
                    className="w-full bg-transparent border-none py-2.5 text-xs font-medium text-white focus:outline-none placeholder:text-slate-500"
                    aria-label="Buscar na minha biblioteca"
                  />
                  {libraryQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setLibraryQuery('');
                        setCurrentPage(1);
                      }}
                      className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      aria-label="Limpar busca da biblioteca"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {animeList.length > 0 && (
                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => handleExportList('csv')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Exportar CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportList('json')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>JSON</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {user.isGoogleOnly ? (
              <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-10 text-center">
                <p className="text-sm text-slate-300 font-medium mb-4">
                  Sua conta atual está conectada apenas com o Google. Para gerenciar sua lista de episódios sincronizada, conecte também sua conta AniList.
                </p>
                <ButtonLink href="/lista" variant="primary" size="md">
                  Explorar Catálogo de Animes
                </ButtonLink>
              </div>
            ) : currentList.length > 0 ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {currentList.map((entry) => {
                    const title = entry.media.title.english || entry.media.title.romaji || 'Anime';
                    const totalEps = entry.media.episodes || '?';
                    return (
                      <div
                        key={entry.id}
                        className="bg-slate-900/50 border border-white/5 hover:border-white/15 rounded-2xl overflow-hidden flex flex-col transition-colors group"
                      >
                        <Link href={`/anime/${entry.media.id}`} className="relative aspect-[2/3] block overflow-hidden">
                          <Image
                            src={entry.media.coverImage.large}
                            alt={title}
                            fill
                            sizes="(max-width: 640px) 50vw, 180px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                          <span className="absolute bottom-2 left-2.5 right-2.5 text-xs font-bold text-white line-clamp-2 leading-snug">
                            {title}
                          </span>
                        </Link>

                        <div className="p-2.5 space-y-2 bg-slate-900/80 border-t border-white/5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                              Ep {entry.progress} / {totalEps}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={updatingId === entry.media.id || entry.progress <= 0}
                                onClick={() =>
                                  handleUpdateProgress(entry.media.id, entry.progress, -1, entry.id)
                                }
                                className="w-6 h-6 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                                aria-label="Diminuir episódio"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={updatingId === entry.media.id}
                                onClick={() =>
                                  handleUpdateProgress(entry.media.id, entry.progress, 1, entry.id)
                                }
                                className="w-6 h-6 rounded-md bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white flex items-center justify-center disabled:opacity-40 cursor-pointer transition-colors"
                                aria-label="Avançar episódio"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/5">
                            <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              Nota
                            </span>
                            <select
                              value={entry.score ? (entry.score > 10 ? Math.round(entry.score / 10) : entry.score) : 0}
                              disabled={updatingId === entry.media.id}
                              onChange={(e) =>
                                handleUpdateScore(
                                  entry.media.id,
                                  entry.progress,
                                  Number(e.target.value),
                                  entry.id
                                )
                              }
                              aria-label={`Nota para ${title}`}
                              className="bg-slate-950 border border-white/10 rounded-md px-2 py-0.5 text-[11px] font-bold text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                            >
                              <option value={0}>—</option>
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
                                <option key={val} value={val}>
                                  {val}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-8">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="p-2 rounded-lg bg-slate-900 border border-white/10 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                      aria-label="Página anterior"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold text-slate-400">
                      Página {currentPage} de {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="p-2 rounded-lg bg-slate-900 border border-white/10 text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                      aria-label="Próxima página"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-12 text-center">
                <p className="text-sm text-slate-400">Nenhum anime nesta categoria ainda.</p>
              </div>
            )}
          </section>
        )}

        {/* Conteúdo da Aba: Estatísticas & DNA */}
        {section === 'stats' && (
          <section className="space-y-6">
            {!user.isGoogleOnly && (
              <ActivityHeatmap history={user.stats?.activityHistory} />
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Gêneros Favoritos */}
              <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
                <h2 className="text-xs font-black uppercase tracking-widest text-blue-400 mb-5">
                  DNA de Gêneros
                </h2>
                <div className="space-y-3.5">
                  {(stats?.genres || []).slice(0, 6).map((g) => {
                    const info = GENRE_MAP[g.genre] || { label: g.genre, color: 'bg-blue-500' };
                    const max = stats?.genres?.[0]?.count || 1;
                    return (
                      <div key={g.genre}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-bold text-slate-200">{info.label}</span>
                          <span className="text-slate-400">{g.count}</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${info.color} rounded-full`}
                            style={{ width: `${Math.round((g.count / max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {(!stats?.genres || stats.genres.length === 0) && (
                    <p className="text-xs text-slate-400">Sem dados de gêneros ainda.</p>
                  )}
                </div>
              </div>

              {/* Estúdios Mais Assistidos */}
              <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
                <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-5">
                  Estúdios Mais Assistidos
                </h2>
                <div className="space-y-3.5">
                  {(stats?.studios || []).slice(0, 6).map((st, idx) => {
                    const max = stats?.studios?.[0]?.count || 1;
                    return (
                      <div key={idx}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-bold text-slate-200 truncate">
                            {st.studio?.name || 'Estúdio'}
                          </span>
                          <span className="text-slate-400">{st.count}</span>
                        </div>
                        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${Math.round((st.count / max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {(!stats?.studios || stats.studios.length === 0) && (
                    <p className="text-xs text-slate-400">Sem dados de estúdios ainda.</p>
                  )}
                </div>
              </div>

              {/* Suas Notas Atribuídas */}
              <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <h2 className="text-xs font-black uppercase tracking-widest text-amber-400">
                    Suas Notas Atribuídas
                  </h2>
                  {stats?.scores && stats.scores.length > 0 && (
                    <span className="text-[10px] font-bold text-slate-400 bg-white/5 px-2 py-0.5 rounded-md">
                      {stats.scores.reduce((acc, s) => acc + s.count, 0)} notas
                    </span>
                  )}
                </div>

                {stats?.scores && stats.scores.length > 0 ? (
                  <div className="flex-grow flex flex-col justify-end">
                    <div className="h-44 flex items-end justify-between gap-2 border-b border-white/10 pb-2">
                      {[...stats.scores]
                        .sort((a, b) => a.score - b.score)
                        .map((sc) => {
                          const maxScore = Math.max(...stats.scores!.map((x) => x.count), 1);
                          const pct = Math.max(12, Math.round((sc.count / maxScore) * 100));
                          return (
                            <div
                              key={sc.score}
                              className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 group"
                              title={`Nota ${sc.score}: ${sc.count} animes`}
                            >
                              <span className="text-[10px] font-bold text-slate-300 tabular-nums">
                                {sc.count}
                              </span>
                              <div className="w-full flex-grow flex items-end justify-center">
                                <div
                                  className="w-full max-w-[22px] bg-amber-500/85 group-hover:bg-amber-400 rounded-t-md transition-colors"
                                  style={{ height: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2">
                      {[...stats.scores]
                        .sort((a, b) => a.score - b.score)
                        .map((sc) => (
                          <span
                            key={sc.score}
                            className="flex-1 text-center text-[10px] font-bold text-slate-400 tabular-nums"
                          >
                            {sc.score}
                          </span>
                        ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Você ainda não atribuiu notas.</p>
                )}
              </div>
            </div>

            {/* Sistema de Conquistas Expandido */}
            <ProfileAchievements stats={stats} />

            {/* Animes Favoritos */}
            {user.favourites?.anime?.nodes && user.favourites.anime.nodes.length > 0 && (
              <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
                <h2 className="text-xs font-black uppercase tracking-widest text-white mb-5 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                  Animes Favoritos
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {user.favourites.anime.nodes.map((fav) => {
                    const favTitle = fav.title.english || fav.title.romaji || 'Anime';
                    return (
                      <Link
                        key={fav.id}
                        href={`/anime/${fav.id}`}
                        className="group block"
                      >
                        <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-white/10 group-hover:border-blue-500/40 mb-2 bg-slate-800 transition-colors">
                          <Image
                            src={fav.coverImage.large}
                            alt={favTitle}
                            fill
                            sizes="140px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <p className="text-[11px] font-bold text-slate-300 group-hover:text-white line-clamp-1">
                          {favTitle}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Personagens Favoritos */}
            {user.favourites?.characters?.nodes && user.favourites.characters.nodes.length > 0 && (
              <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
                <h2 className="text-xs font-black uppercase tracking-widest text-white mb-5">
                  Personagens Favoritos
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-3">
                  {user.favourites.characters.nodes.map((char) => (
                    <div key={char.id} className="text-center">
                      <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 mb-2 bg-slate-800">
                        <Image
                          src={char.image.large}
                          alt={char.name.full}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </div>
                      <p className="text-[10px] font-bold text-slate-300 line-clamp-1">
                        {char.name.full}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
