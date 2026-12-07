'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Fuse from 'fuse.js';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AniListAPI } from '@/lib/api';
import { ButtonLink } from '@/components/ui/Button';
import SegmentedControl from '@/components/ui/SegmentedControl';
import ProfileHeader from '@/components/profile/ProfileHeader';
import ProfileLibrary from '@/components/profile/ProfileLibrary';
import ProfileStats from '@/components/profile/ProfileStats';
import ProfileFavorites from '@/components/profile/ProfileFavorites';
import {
  LIST_TABS,
  type MediaListGroup,
  type ProfileUser,
} from '@/components/profile/types';
import { BarChart3, BookMarked, UserX } from 'lucide-react';

interface ProfileQueryData {
  user: ProfileUser;
  animeList: MediaListGroup[];
}

const USER_GQL = `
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

const LIST_GQL = `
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

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();

  const [activeTab, setActiveTab] = useState('CURRENT');
  const [section, setSection] = useState<'library' | 'stats'>('library');
  const [libraryQuery, setLibraryQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const itemsPerPage = 18;

  const getSessionToken = useCallback(() => {
    const nextAuthToken = (session as { accessToken?: string } | null)?.accessToken;
    const localToken = typeof window !== 'undefined' ? localStorage.getItem('anilist_token') : null;
    return nextAuthToken || localToken;
  }, [session]);

  const token = getSessionToken();

  useEffect(() => {
    if (status === 'unauthenticated' && !token) {
      router.push('/login');
    }
  }, [status, token, router]);

  const sessionProvider = (session as { provider?: string } | null)?.provider;

  const queryKey = useMemo(
    () => [
      'profile-data',
      sessionProvider || 'local',
      token || (session?.user?.name ? `session:${session.user.name}` : 'guest'),
    ],
    [sessionProvider, token, session?.user?.name]
  );

  const buildGoogleFallback = useCallback((): ProfileQueryData | null => {
    if (!session?.user) return null;
    return {
      user: {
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
      },
      animeList: [],
    };
  }, [session]);

  const { data: profileData, isLoading, isFetching } = useQuery<ProfileQueryData | null>({
    queryKey,
    enabled: status !== 'loading' && (Boolean(token) || Boolean(session?.user)),
    staleTime: 2 * 60 * 1000,
    queryFn: async () => {
      if (sessionProvider === 'myanimelist') {
        const res = await fetch('/api/mal/profile', { cache: 'no-store' });
        if (!res.ok) {
          if (res.status === 401) {
            router.push('/login');
            return null;
          }
          throw new Error('MAL_PROFILE_FETCH_FAILED');
        }
        return (await res.json()) as ProfileQueryData;
      }

      // Se estiver logado apenas com Google (sem token AniList), usa perfil da sessão
      if ((!token || sessionProvider === 'google') && session?.user) {
        return buildGoogleFallback();
      }

      if (!token) return null;

      const userData = await AniListAPI.query(USER_GQL, {}, token);
      if (!userData?.Viewer) {
        localStorage.removeItem('anilist_token');
        localStorage.removeItem('anilist_user');
        if (session?.user) {
          return buildGoogleFallback();
        }
        router.push('/login');
        return null;
      }

      const listData = await AniListAPI.query(
        LIST_GQL,
        { userId: userData.Viewer.id },
        token,
        true
      );

      return {
        user: userData.Viewer as ProfileUser,
        animeList: (listData?.MediaListCollection?.lists as MediaListGroup[]) || [],
      };
    },
  });

  // Mutação otimista para +1 / -1 episódio
  const progressMutation = useMutation({
    mutationFn: async (vars: {
      mediaId: number;
      newProgress: number;
      entryId?: number;
    }) => {
      if (sessionProvider === 'myanimelist') {
        const entry = profileData?.animeList
          .flatMap((g) => g.entries)
          .find((e) => e.media.id === vars.mediaId);
        const malId = entry?.malId || vars.mediaId;
        const res = await fetch('/api/mal/list', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            malId,
            status: activeTab,
            progress: vars.newProgress,
          }),
        });
        if (!res.ok) throw new Error('MAL_PROGRESS_UPDATE_FAILED');
        const json = (await res.json()) as { progress?: number };
        return { SaveMediaListEntry: { progress: json.progress ?? vars.newProgress } };
      }

      if (!token) throw new Error('Token ausente');
      return AniListAPI.saveMediaListEntry(
        vars.mediaId,
        activeTab,
        vars.newProgress,
        token,
        undefined,
        vars.entryId
      );
    },
    onMutate: async (vars) => {
      setUpdatingId(vars.mediaId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ProfileQueryData | null>(queryKey);

      queryClient.setQueryData<ProfileQueryData | null>(queryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          animeList: old.animeList.map((group) => ({
            ...group,
            entries: group.entries.map((entry) =>
              entry.media.id === vars.mediaId
                ? { ...entry, progress: vars.newProgress }
                : entry
            ),
          })),
        };
      });

      return { previous };
    },
    onSuccess: (data, vars) => {
      const savedProgress = data?.SaveMediaListEntry?.progress ?? vars.newProgress;
      toast.success(`Progresso atualizado para Ep ${savedProgress}!`);
    },
    onError: (_err, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
      toast.error(
        sessionProvider === 'myanimelist'
          ? 'Erro ao atualizar episódio no MyAnimeList.'
          : 'Erro ao atualizar episódio na AniList.'
      );
    },
    onSettled: () => {
      setUpdatingId(null);
    },
  });

  // Mutação otimista para nota
  const scoreMutation = useMutation({
    mutationFn: async (vars: {
      mediaId: number;
      progress: number;
      score: number;
      entryId?: number;
    }) => {
      if (sessionProvider === 'myanimelist') {
        const entry = profileData?.animeList
          .flatMap((g) => g.entries)
          .find((e) => e.media.id === vars.mediaId);
        const malId = entry?.malId || vars.mediaId;
        const res = await fetch('/api/mal/list', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            malId,
            status: activeTab,
            progress: vars.progress,
            score: vars.score,
          }),
        });
        if (!res.ok) throw new Error('MAL_SCORE_UPDATE_FAILED');
        return res.json();
      }

      if (!token) throw new Error('Token ausente');
      return AniListAPI.saveMediaListEntry(
        vars.mediaId,
        activeTab,
        vars.progress,
        token,
        vars.score,
        vars.entryId
      );
    },
    onMutate: async (vars) => {
      setUpdatingId(vars.mediaId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ProfileQueryData | null>(queryKey);

      queryClient.setQueryData<ProfileQueryData | null>(queryKey, (old) => {
        if (!old) return old;
        return {
          ...old,
          animeList: old.animeList.map((group) => ({
            ...group,
            entries: group.entries.map((entry) =>
              entry.media.id === vars.mediaId ? { ...entry, score: vars.score } : entry
            ),
          })),
        };
      });

      return { previous };
    },
    onSuccess: (_data, vars) => {
      toast.success(vars.score > 0 ? `Nota ${vars.score} salva!` : 'Nota removida!');
    },
    onError: (_err, _vars, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(queryKey, context.previous);
      }
      toast.error(
        sessionProvider === 'myanimelist'
          ? 'Erro ao salvar nota no MyAnimeList.'
          : 'Erro ao salvar nota na AniList.'
      );
    },
    onSettled: () => {
      setUpdatingId(null);
    },
  });

  const handleUpdateProgress = (
    mediaId: number,
    currentProgress: number,
    delta: number,
    entryId?: number
  ) => {
    const newProgress = currentProgress + delta;
    if (!token || updatingId || newProgress < 0) return;
    progressMutation.mutate({ mediaId, newProgress, entryId });
  };

  const handleUpdateScore = (
    mediaId: number,
    progress: number,
    score: number,
    entryId?: number
  ) => {
    if (!token || updatingId) return;
    scoreMutation.mutate({ mediaId, progress, score, entryId });
  };

  const animeList = useMemo(() => profileData?.animeList ?? [], [profileData?.animeList]);
  const user = profileData?.user ?? null;

  const handleExportList = (format: 'json' | 'csv') => {
    const allEntries = animeList.flatMap((group) =>
      group.entries.map((entry) => ({
        status: group.name,
        id: entry.media.id,
        title: entry.media.title.english || entry.media.title.romaji || 'Anime',
        progress: entry.progress,
        episodes: entry.media.episodes || '',
        score: entry.score || 0,
        format: entry.media.format || '',
      }))
    );

    if (allEntries.length === 0) {
      toast.error('Sua lista está vazia para exportar.');
      return;
    }

    let content = '';
    let mime = 'application/json';
    if (format === 'json') {
      content = JSON.stringify(allEntries, null, 2);
    } else {
      mime = 'text/csv;charset=utf-8;';
      const header = 'Status,ID,Titulo,Progresso,Episodios,Nota,Formato';
      const rows = allEntries.map(
        (r) =>
          `"${r.status}",${r.id},"${r.title.replace(/"/g, '""')}",${r.progress},${r.episodes},${r.score},"${r.format}"`
      );
      content = [header, ...rows].join('\n');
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

  const rawTabEntries = useMemo(
    () => animeList.find((l) => l.status === activeTab)?.entries || [],
    [animeList, activeTab]
  );

  const fuse = useMemo(
    () =>
      new Fuse(rawTabEntries, {
        keys: ['media.title.romaji', 'media.title.english'],
        threshold: 0.38,
        ignoreLocation: true,
      }),
    [rawTabEntries]
  );

  if (status === 'loading' || isLoading || (isFetching && !user)) {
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
              <div
                key={i}
                className="aspect-[2/3] rounded-2xl bg-slate-900/70 border border-white/5"
              />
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
        <p className="text-sm text-slate-400 mb-6 max-w-sm">
          Conecte sua conta novamente para acessar sua biblioteca e estatísticas.
        </p>
        <ButtonLink href="/login" variant="primary" size="md">
          Fazer Login
        </ButtonLink>
      </main>
    );
  }

  const trimmedQuery = libraryQuery.trim();
  const fullList = trimmedQuery
    ? fuse.search(trimmedQuery).map((r) => r.item)
    : rawTabEntries;
  const totalPages = Math.max(1, Math.ceil(fullList.length / itemsPerPage));
  const currentList = fullList.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <main className="min-h-screen bg-slate-950 pb-20">
      <ProfileHeader user={user} onLogout={handleLogout} />

      <div className="container mx-auto px-4 lg:px-8 max-w-6xl mt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <SegmentedControl
            value={section}
            onChange={setSection}
            options={[
              {
                value: 'library',
                label: 'Minha Biblioteca',
                icon: <BookMarked className="w-3.5 h-3.5" />,
              },
              {
                value: 'stats',
                label: 'Estatísticas & DNA',
                icon: <BarChart3 className="w-3.5 h-3.5" />,
              },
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

        {section === 'library' && (
          <ProfileLibrary
            isGoogleOnly={user.isGoogleOnly}
            hasLists={animeList.length > 0}
            currentList={currentList}
            libraryQuery={libraryQuery}
            onQueryChange={(q) => {
              setLibraryQuery(q);
              setCurrentPage(1);
            }}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            updatingId={updatingId}
            onUpdateProgress={handleUpdateProgress}
            onUpdateScore={handleUpdateScore}
            onExportList={handleExportList}
          />
        )}

        {section === 'stats' && (
          <div className="space-y-6">
            <ProfileStats user={user} />
            <ProfileFavorites favourites={user.favourites} />
          </div>
        )}
      </div>
    </main>
  );
}
