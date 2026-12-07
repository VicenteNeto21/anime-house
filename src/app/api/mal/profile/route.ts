import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getAniListIdByMalId } from '@/lib/server/anime-mapping';

const MAL_TO_INTERNAL_STATUS: Record<string, string> = {
  watching: 'CURRENT',
  completed: 'COMPLETED',
  plan_to_watch: 'PLANNING',
  on_hold: 'PAUSED',
  dropped: 'DROPPED',
};

interface MalUserResponse {
  id: number;
  name: string;
  picture?: string;
  anime_statistics?: {
    num_items?: number;
    num_days_watched?: number;
    num_episodes?: number;
    mean_score?: number;
  };
}

interface MalListNode {
  id: number;
  title: string;
  main_picture?: {
    large?: string;
    medium?: string;
  };
  num_episodes?: number;
  media_type?: string;
  mean?: number;
  status?: string;
  genres?: { id: number; name: string }[];
  studios?: { id: number; name: string }[];
}

interface MalListItem {
  node: MalListNode;
  list_status?: {
    status?: string;
    score?: number;
    num_episodes_watched?: number;
  };
}

export async function GET() {
  const session = await getServerSession(authOptions);
  const provider = (session as { provider?: string } | null)?.provider;
  const accessToken = (session as { accessToken?: string } | null)?.accessToken;

  if (provider !== 'myanimelist' || !accessToken) {
    return NextResponse.json({ error: 'Sessão MyAnimeList ausente ou expirada' }, { status: 401 });
  }

  try {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    };

    const [userRes, listRes] = await Promise.all([
      fetch('https://api.myanimelist.net/v2/users/@me?fields=anime_statistics', {
        headers,
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      }),
      fetch(
        'https://api.myanimelist.net/v2/users/@me/animelist?fields=list_status,num_episodes,media_type,mean,status,genres,studios&limit=100&sort=list_updated_at',
        {
          headers,
          cache: 'no-store',
          signal: AbortSignal.timeout(10000),
        }
      ),
    ]);

    if (!userRes.ok) {
      return NextResponse.json(
        { error: 'Falha ao consultar perfil no MyAnimeList' },
        { status: userRes.status }
      );
    }

    const malUser = (await userRes.json()) as MalUserResponse;
    const malListData = listRes.ok
      ? ((await listRes.json()) as { data?: MalListItem[] })
      : { data: [] };

    const items = malListData.data ?? [];

    const grouped = new Map<
      string,
      Array<{
        id: number;
        malId: number;
        progress: number;
        score: number;
        media: {
          id: number;
          title: { romaji: string; english: string };
          coverImage: { large: string };
          episodes: number | null;
          format?: string;
          averageScore: number | null;
          status?: string;
        };
      }>
    >();

    const genreCounts = new Map<string, number>();
    const studioCounts = new Map<string, number>();
    const scoreCounts = new Map<number, number>();

    const resolvedIds = await Promise.all(
      items.map((item) => getAniListIdByMalId(item.node.id))
    );

    items.forEach((item, index) => {
      const node = item.node;
      const listStatus = item.list_status;
      const internalStatus =
        MAL_TO_INTERNAL_STATUS[listStatus?.status || 'watching'] || 'CURRENT';

      const anilistId = resolvedIds[index] ?? node.id;
      const score = listStatus?.score || 0;
      const progress = listStatus?.num_episodes_watched || 0;

      if (score > 0) {
        scoreCounts.set(score, (scoreCounts.get(score) || 0) + 1);
      }
      for (const g of node.genres || []) {
        genreCounts.set(g.name, (genreCounts.get(g.name) || 0) + 1);
      }
      for (const s of node.studios || []) {
        studioCounts.set(s.name, (studioCounts.get(s.name) || 0) + 1);
      }

      const bucket = grouped.get(internalStatus) || [];
      bucket.push({
        id: node.id,
        malId: node.id,
        progress,
        score,
        media: {
          id: anilistId,
          title: {
            romaji: node.title,
            english: node.title,
          },
          coverImage: {
            large:
              node.main_picture?.large ||
              node.main_picture?.medium ||
              'https://placehold.co/300x450/0f172a/94a3b8?text=MAL',
          },
          episodes: node.num_episodes || null,
          format: node.media_type?.toUpperCase(),
          averageScore: node.mean ? Math.round(node.mean * 10) : null,
          status: node.status,
        },
      });
      grouped.set(internalStatus, bucket);
    });

    const animeList = Array.from(grouped.entries()).map(([statusKey, entries]) => ({
      name: statusKey,
      status: statusKey,
      entries,
    }));

    const genres = Array.from(genreCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([genre, count]) => ({ genre, count }));

    const studios = Array.from(studioCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ studio: { name }, count }));

    const scores = Array.from(scoreCounts.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([score, count]) => ({ score, count }));

    const stats = malUser.anime_statistics;

    return NextResponse.json({
      user: {
        id: malUser.id,
        name: malUser.name,
        provider: 'myanimelist',
        avatar: {
          large:
            malUser.picture ||
            'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y',
        },
        bannerImage: null,
        statistics: {
          anime: {
            count: stats?.num_items ?? items.length,
            minutesWatched: Math.round((stats?.num_days_watched || 0) * 1440),
            episodesWatched: stats?.num_episodes ?? 0,
            meanScore: stats?.mean_score ? Math.round(stats.mean_score * 10) : 0,
            genres,
            studios,
            scores,
          },
        },
      },
      animeList,
    });
  } catch (error) {
    console.error('MAL_PROFILE_ERROR:', error);
    return NextResponse.json(
      { error: 'Erro ao sincronizar perfil do MyAnimeList' },
      { status: 500 }
    );
  }
}
