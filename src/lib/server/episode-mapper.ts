/**
 * EPISODE_MAPPER // LIB_SERVER
 *
 * Cruzamento multi-fonte de IDs AniList para listas de episódios,
 * inspirado em mappers open-source (hianime-mapper / Anivexa-API):
 * 1. Ani.zip (mapping direto + thumbnails)
 * 2. Fribb/anime-lists (AniList -> MAL / Kitsu)
 * 3. Jikan / MyAnimeList (fallback oficial de episódios)
 * 4. Kitsu Edge API (por Kitsu ID ou busca com String Similarity)
 */

import { getAniZipEpisodes, translateBatchToPtBr, type AniZipEpisode } from '@/lib/anizip';
import { getAnimeMapping, type AnimeMappingResult } from '@/lib/server/anime-mapping';
import { findBestMatch } from '@/lib/similarity';

export type EpisodeMapSource = 'anizip' | 'jikan' | 'kitsu' | 'none';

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

async function fetchJikanEpisodes(malId: number): Promise<AniZipEpisode[]> {
  try {
    const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/episodes?page=1`, {
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return [];

    const json = (await res.json()) as { data?: JikanEpisodeRaw[] };
    const rows = Array.isArray(json.data) ? json.data : [];
    const parsed: AniZipEpisode[] = [];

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
    const baseUrl = process.env.NEXT_PUBLIC_KITSU_BASE_URL || 'https://kitsu.io/api/edge';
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
  try {
    const baseUrl = process.env.NEXT_PUBLIC_KITSU_BASE_URL || 'https://kitsu.io/api/edge';
    const res = await fetch(
      `${baseUrl}/anime/${kitsuId}/episodes?page[limit]=20&sort=number`,
      {
        headers: { Accept: 'application/vnd.api+json' },
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) return [];

    const json = (await res.json()) as { data?: KitsuEpisodeRaw[] };
    const rows = Array.isArray(json.data) ? json.data : [];
    const parsed: AniZipEpisode[] = [];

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

    parsed.sort((a, b) => a.episodeNumber - b.episodeNumber);
    return await translateEpisodeTitles(parsed);
  } catch {
    return [];
  }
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
    return { source: 'anizip', mapping, episodes: anizipEpisodes };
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

  return { source: 'none', mapping, episodes: [] };
}
