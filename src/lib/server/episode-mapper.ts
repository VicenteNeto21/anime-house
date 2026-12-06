/**
 * EPISODE_MAPPER // LIB_SERVER
 *
 * Cruzamento multi-fonte de IDs AniList para listas de episódios,
 * inspirado em mappers open-source (hianime-mapper / Anivexa-API / anime-mapper):
 * 1. Ani.zip (mapping direto + thumbnails + tradução PT-BR)
 * 2. TMDB Season API (títulos e sinopses em PT-BR nativo + thumbnails HD)
 * 3. Jikan / MyAnimeList (paginado até 500 episódios)
 * 4. Kitsu Edge API (paginado até 100 episódios, por ID ou String Similarity)
 * 5. @consumet/extensions (Hianime local com String Similarity, sem API externa)
 */

import { getAniZipEpisodes, translateBatchToPtBr, type AniZipEpisode } from '@/lib/anizip';
import { getAnimeMapping, type AnimeMappingResult } from '@/lib/server/anime-mapping';
import { findBestMatch } from '@/lib/similarity';
import { env } from '@/env';

export type EpisodeMapSource = 'anizip' | 'tmdb' | 'jikan' | 'kitsu' | 'consumet' | 'none';

export interface EpisodeMapResult {
  source: EpisodeMapSource;
  mapping: AnimeMappingResult | null;
  episodes: AniZipEpisode[];
}

interface JikanEpisodeRaw {
  mal_id?: number;
  title?: string | null;
  title_romanji?: string | null;
  aired?: string | null;
}

interface KitsuEpisodeRaw {
  attributes?: {
    number?: number | null;
    canonicalTitle?: string | null;
    titles?: Record<string, string | undefined>;
    airdate?: string | null;
    length?: number | null;
    thumbnail?: { original?: string | null } | null;
  };
}

interface KitsuAnimeSearchItem {
  id: string;
  attributes?: {
    canonicalTitle?: string | null;
    titles?: Record<string, string | undefined>;
    abbreviatedTitles?: string[];
  };
}

interface TmdbEpisodeRaw {
  episode_number?: number;
  name?: string;
  still_path?: string | null;
  air_date?: string | null;
  runtime?: number | null;
}

async function translateEpisodeTitles(episodes: AniZipEpisode[]): Promise<AniZipEpisode[]> {
  const indices = episodes
    .map((ep, idx) => (ep.title ? idx : -1))
    .filter((idx) => idx !== -1);

  if (indices.length === 0) return episodes;

  const translated = await translateBatchToPtBr(indices.map((idx) => episodes[idx].title));
  const result = episodes.map((ep) => ({ ...ep }));
  indices.forEach((epIdx, tIdx) => {
    if (translated[tIdx]) {
      result[epIdx].title = translated[tIdx];
    }
  });
  return result;
}

async function fetchTmdbSeasonEpisodes(
  tmdbId: number,
  season = 1
): Promise<AniZipEpisode[]> {
  const apiKey = env.TMDB_API_KEY || env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!apiKey) return [];

  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/tv/${tmdbId}/season/${season}?api_key=${apiKey}&language=pt-BR`,
      {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) return [];

    const json = (await res.json()) as { episodes?: TmdbEpisodeRaw[] };
    const rows = Array.isArray(json.episodes) ? json.episodes : [];
    const parsed: AniZipEpisode[] = [];

    for (const row of rows) {
      const epNum = Number(row.episode_number);
      if (!Number.isFinite(epNum) || epNum <= 0) continue;

      const rawName = (row.name || '').trim();
      const isGeneric = /^epis[oó]dio\s+\d+$/i.test(rawName);
      parsed.push({
        episodeNumber: epNum,
        title: isGeneric ? '' : rawName,
        thumbnail: row.still_path
          ? `https://image.tmdb.org/t/p/w500${row.still_path}`
          : undefined,
        airDate: row.air_date || undefined,
        runtime: row.runtime || undefined,
      });
    }

    parsed.sort((a, b) => a.episodeNumber - b.episodeNumber);
    return parsed;
  } catch {
    return [];
  }
}

async function fetchJikanEpisodes(malId: number): Promise<AniZipEpisode[]> {
  const MAX_PAGES = 5;
  const parsed: AniZipEpisode[] = [];

  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/episodes?page=${page}`, {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      });
      if (!res.ok) break;

      const json = (await res.json()) as {
        data?: JikanEpisodeRaw[];
        pagination?: { has_next_page?: boolean };
      };
      const rows = Array.isArray(json.data) ? json.data : [];

      for (const row of rows) {
        const epNum = Number(row.mal_id);
        if (!Number.isFinite(epNum) || epNum <= 0) continue;
        const title = (row.title || row.title_romanji || '').trim();
        parsed.push({
          episodeNumber: epNum,
          title,
          airDate: row.aired ? row.aired.slice(0, 10) : undefined,
        });
      }

      if (!json.pagination?.has_next_page) break;
    }

    parsed.sort((a, b) => a.episodeNumber - b.episodeNumber);
    return await translateEpisodeTitles(parsed);
  } catch {
    return [];
  }
}

async function resolveKitsuIdByTitles(titles: string[]): Promise<number | null> {
  const cleanTitles = titles.map((t) => t?.trim()).filter((t): t is string => Boolean(t));
  if (cleanTitles.length === 0) return null;

  try {
    const baseUrl = env.NEXT_PUBLIC_KITSU_BASE_URL || 'https://kitsu.io/api/edge';
    const res = await fetch(
      `${baseUrl}/anime?filter[text]=${encodeURIComponent(cleanTitles[0])}&page[limit]=5`,
      {
        headers: { Accept: 'application/vnd.api+json' },
        signal: AbortSignal.timeout(3500),
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) return null;

    const json = (await res.json()) as { data?: KitsuAnimeSearchItem[] };
    const candidates = Array.isArray(json.data) ? json.data : [];

    const match = findBestMatch(
      cleanTitles,
      candidates,
      (item) => [
        item.attributes?.canonicalTitle,
        ...Object.values(item.attributes?.titles || {}),
        ...(item.attributes?.abbreviatedTitles || []),
      ],
      0.6
    );

    const parsedId = match ? Number(match.item.id) : NaN;
    return Number.isFinite(parsedId) && parsedId > 0 ? parsedId : null;
  } catch {
    return null;
  }
}

async function fetchKitsuEpisodes(kitsuId: number): Promise<AniZipEpisode[]> {
  const MAX_PAGES = 5;
  const parsed: AniZipEpisode[] = [];

  try {
    const baseUrl = env.NEXT_PUBLIC_KITSU_BASE_URL || 'https://kitsu.io/api/edge';
    let nextUrl: string | null = `${baseUrl}/anime/${kitsuId}/episodes?page[limit]=20&sort=number`;

    for (let page = 0; page < MAX_PAGES && nextUrl; page++) {
      const res = await fetch(nextUrl, {
        headers: { Accept: 'application/vnd.api+json' },
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      });
      if (!res.ok) break;

      const json = (await res.json()) as {
        data?: KitsuEpisodeRaw[];
        links?: { next?: string };
      };
      const rows = Array.isArray(json.data) ? json.data : [];

      for (const row of rows) {
        const attrs = row.attributes;
        const epNum = Number(attrs?.number);
        if (!Number.isFinite(epNum) || epNum <= 0) continue;

        const title = (
          attrs?.canonicalTitle ||
          attrs?.titles?.en_us ||
          attrs?.titles?.en ||
          attrs?.titles?.en_jp ||
          ''
        ).trim();

        parsed.push({
          episodeNumber: epNum,
          title,
          thumbnail: attrs?.thumbnail?.original || undefined,
          airDate: attrs?.airdate || undefined,
          runtime: attrs?.length || undefined,
        });
      }

      nextUrl = json.links?.next || null;
    }

    parsed.sort((a, b) => a.episodeNumber - b.episodeNumber);
    return await translateEpisodeTitles(parsed);
  } catch {
    return [];
  }
}

async function fetchConsumetEpisodes(titles: string[]): Promise<AniZipEpisode[]> {
  const cleanTitles = titles.map((t) => t?.trim()).filter((t): t is string => Boolean(t));
  if (cleanTitles.length === 0) return [];

  try {
    const { ANIME } = await import('@consumet/extensions');
    const provider = new ANIME.Hianime();
    const searchRes = await Promise.race([
      provider.search(cleanTitles[0]),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4500)),
    ]);

    if (!searchRes || !Array.isArray(searchRes.results) || searchRes.results.length === 0) {
      return [];
    }

    const match = findBestMatch(
      cleanTitles,
      searchRes.results,
      (item) => [typeof item.title === 'string' ? item.title : item.title?.english || item.title?.romaji],
      0.65
    );

    if (!match?.item?.id) return [];

    const info = await Promise.race([
      provider.fetchAnimeInfo(match.item.id),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4500)),
    ]);

    const rawEpisodes = info?.episodes;
    if (!Array.isArray(rawEpisodes) || rawEpisodes.length === 0) return [];

    const parsed: AniZipEpisode[] = rawEpisodes
      .map((ep) => ({
        episodeNumber: Number(ep.number),
        title: (ep.title || '').trim(),
      }))
      .filter((ep) => Number.isFinite(ep.episodeNumber) && ep.episodeNumber > 0)
      .sort((a, b) => a.episodeNumber - b.episodeNumber);

    return await translateEpisodeTitles(parsed);
  } catch {
    return [];
  }
}

/**
 * Mapeia um ID da AniList para a lista de episódios mais completa disponível.
 */
export async function mapAniListToEpisodes(
  anilistId: number | string,
  titles: Array<string | null | undefined> = []
): Promise<EpisodeMapResult> {
  const cleanTitles = titles.map((t) => t?.trim()).filter((t): t is string => Boolean(t));

  const [anizipEpisodes, mapping] = await Promise.all([
    getAniZipEpisodes(anilistId),
    getAnimeMapping(anilistId),
  ]);

  if (anizipEpisodes.length > 0) {
    // Enriquece thumbnails faltantes com TMDB quando disponível
    if (
      mapping?.tmdbId &&
      mapping.type === 'tv' &&
      anizipEpisodes.some((ep) => !ep.thumbnail)
    ) {
      const tmdbEps = await fetchTmdbSeasonEpisodes(mapping.tmdbId, mapping.season);
      if (tmdbEps.length > 0) {
        const tmdbMap = new Map(tmdbEps.map((e) => [e.episodeNumber, e]));
        const enriched = anizipEpisodes.map((ep) => {
          const match = tmdbMap.get(ep.episodeNumber);
          return {
            ...ep,
            thumbnail: ep.thumbnail || match?.thumbnail,
            title: ep.title || match?.title || '',
          };
        });
        return { source: 'anizip', mapping, episodes: enriched };
      }
    }

    return { source: 'anizip', mapping, episodes: anizipEpisodes };
  }

  if (mapping?.tmdbId && mapping.type === 'tv') {
    const tmdbEpisodes = await fetchTmdbSeasonEpisodes(mapping.tmdbId, mapping.season);
    if (tmdbEpisodes.length > 0) {
      return { source: 'tmdb', mapping, episodes: tmdbEpisodes };
    }
  }

  if (mapping?.malId) {
    const jikanEpisodes = await fetchJikanEpisodes(mapping.malId);
    if (jikanEpisodes.length > 0) {
      return { source: 'jikan', mapping, episodes: jikanEpisodes };
    }
  }

  const kitsuId = mapping?.kitsuId || (await resolveKitsuIdByTitles(cleanTitles));
  if (kitsuId) {
    const kitsuEpisodes = await fetchKitsuEpisodes(kitsuId);
    if (kitsuEpisodes.length > 0) {
      return { source: 'kitsu', mapping, episodes: kitsuEpisodes };
    }
  }

  const consumetEpisodes = await fetchConsumetEpisodes(cleanTitles);
  if (consumetEpisodes.length > 0) {
    return { source: 'consumet', mapping, episodes: consumetEpisodes };
  }

  return { source: 'none', mapping, episodes: [] };
}
