import { getAnimeMapping, type AnimeMappingResult, type ExternalDatabaseLink } from '@/lib/server/anime-mapping';
import { findBestMatch } from '@/lib/similarity';
import type { Anime } from '@/lib/api';

export interface SourceStat {
  id: 'anilist' | 'mal' | 'kitsu' | 'tmdb';
  name: string;
  badge: string;
  score: string | null;
  secondaryLabel: string | null;
  url: string | null;
  accentColor: string;
}

export interface MultiSourceResult {
  sources: SourceStat[];
  databases: ExternalDatabaseLink[];
}

async function fetchMalStats(malId?: number | null): Promise<SourceStat | null> {
  if (!malId || !Number.isFinite(malId)) return null;

  try {
    const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: {
        score?: number | null;
        rank?: number | null;
        members?: number | null;
        url?: string;
      };
    };

    const data = json.data;
    if (!data) return null;

    return {
      id: 'mal',
      name: 'MyAnimeList',
      badge: 'Jikan API',
      score: data.score ? `${data.score.toFixed(2)} / 10` : null,
      secondaryLabel: data.rank
        ? `Rank #${data.rank}`
        : data.members
          ? `${(data.members / 1000).toFixed(0)}k membros`
          : null,
      url: data.url || `https://myanimelist.net/anime/${malId}`,
      accentColor: '#2E51A2',
    };
  } catch {
    return null;
  }
}

async function fetchKitsuStats(title: string, kitsuId?: number | null): Promise<SourceStat | null> {
  if (!title && !kitsuId) return null;

  try {
    const baseUrl = process.env.NEXT_PUBLIC_KITSU_BASE_URL || 'https://kitsu.io/api/edge';
    const endpoint = kitsuId
      ? `${baseUrl}/anime/${kitsuId}`
      : `${baseUrl}/anime?filter[text]=${encodeURIComponent(title)}&page[limit]=5`;

    const res = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.api+json' },
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;

    type KitsuItem = {
      id: string;
      attributes?: {
        slug?: string;
        canonicalTitle?: string | null;
        titles?: Record<string, string | undefined>;
        abbreviatedTitles?: string[];
        averageRating?: string | null;
        ratingRank?: number | null;
        popularityRank?: number | null;
      };
    };

    const json = (await res.json()) as { data?: KitsuItem | KitsuItem[] };
    const item = Array.isArray(json.data)
      ? findBestMatch(
          title,
          json.data,
          (entry) => [
            entry.attributes?.canonicalTitle,
            ...Object.values(entry.attributes?.titles || {}),
            ...(entry.attributes?.abbreviatedTitles || []),
          ],
          0.55
        )?.item || json.data[0]
      : json.data;
    if (!item) return null;

    const attrs = item.attributes;
    const avg = attrs?.averageRating ? Number(attrs.averageRating) : null;

    return {
      id: 'kitsu',
      name: 'Kitsu',
      badge: 'Kitsu Edge',
      score: avg && !Number.isNaN(avg) ? `${avg.toFixed(1)}%` : null,
      secondaryLabel: attrs?.ratingRank
        ? `Rank #${attrs.ratingRank}`
        : attrs?.popularityRank
          ? `Pop #${attrs.popularityRank}`
          : null,
      url: `https://kitsu.io/anime/${attrs?.slug || item.id}`,
      accentColor: '#F75239',
    };
  } catch {
    return null;
  }
}

async function fetchTmdbStats(mapping: AnimeMappingResult | null): Promise<SourceStat | null> {
  if (!mapping?.tmdbId) return null;

  const mediaType = mapping.type === 'movie' ? 'movie' : 'tv';
  const tmdbUrl = `https://www.themoviedb.org/${mediaType}/${mapping.tmdbId}`;
  const apiKey = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;

  let score: string | null = null;
  let secondaryLabel: string | null = mapping.imdbId ? `IMDb ${mapping.imdbId}` : `TMDB #${mapping.tmdbId}`;

  if (apiKey) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/${mediaType}/${mapping.tmdbId}?api_key=${apiKey}&language=pt-BR`,
        {
          next: { revalidate: 86400 },
          signal: AbortSignal.timeout(3500),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          vote_average?: number;
          vote_count?: number;
        };
        if (data.vote_average && data.vote_average > 0) {
          score = `${data.vote_average.toFixed(1)} / 10`;
        }
        if (data.vote_count && data.vote_count > 0) {
          secondaryLabel = `${data.vote_count.toLocaleString('pt-BR')} votos`;
        }
      }
    } catch {
      // Fallback para apenas link + ID mapeado
    }
  }

  return {
    id: 'tmdb',
    name: 'TMDB',
    badge: mediaType === 'movie' ? 'Filme' : 'Série TV',
    score,
    secondaryLabel,
    url: tmdbUrl,
    accentColor: '#01B4E4',
  };
}

export async function getMultiSourceStats(anime: Anime): Promise<MultiSourceResult> {
  const mapping = await getAnimeMapping(anime.id);

  const anilistStat: SourceStat = {
    id: 'anilist',
    name: 'AniList',
    badge: 'GraphQL',
    score: anime.rating && anime.rating !== 'N/A' && anime.rating !== '0' ? `${anime.rating}%` : null,
    secondaryLabel: anime.popularity
      ? `${anime.popularity.toLocaleString('pt-BR')} usuários`
      : null,
    url: `https://anilist.co/anime/${anime.id}`,
    accentColor: '#02A9FF',
  };

  const malId = anime.malId || mapping?.malId;

  const [malRes, kitsuRes, tmdbRes] = await Promise.allSettled([
    fetchMalStats(malId),
    fetchKitsuStats(anime.title, mapping?.kitsuId),
    fetchTmdbStats(mapping),
  ]);

  const sources: SourceStat[] = [anilistStat];

  if (malRes.status === 'fulfilled' && malRes.value) {
    sources.push(malRes.value);
  }
  if (kitsuRes.status === 'fulfilled' && kitsuRes.value) {
    sources.push(kitsuRes.value);
  }
  if (tmdbRes.status === 'fulfilled' && tmdbRes.value) {
    sources.push(tmdbRes.value);
  }

  return {
    sources,
    databases: mapping?.databases ?? [],
  };
}
