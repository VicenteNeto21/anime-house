/**
 * ANIME_MAPPING // LIB_SERVER
 *
 * Mapeamento em memória entre AniList, MyAnimeList, Kitsu, TMDB, TheTVDB,
 * AniDB, Anime-Planet, aniSearch, LiveChart.me e IMDb usando a base
 * open-source Fribb/anime-lists (~39.000 títulos).
 */

interface FribbAnimeItem {
  anilist_id?: number;
  mal_id?: number;
  kitsu_id?: number;
  anidb_id?: number;
  thetvdb_id?: number;
  themoviedb_id?: { tv?: number; movie?: number } | number;
  imdb_id?: string[] | string;
  'anime-planet_id'?: string | number;
  anisearch_id?: number;
  livechart_id?: number;
  season?: { tvdb?: number; tmdb?: number } | number;
  type?: string;
}

export interface ExternalDatabaseLink {
  id: string;
  name: string;
  url: string;
  domain: string;
}

export interface AnimeMappingResult {
  anilistId: number;
  malId: number | null;
  kitsuId: number | null;
  tmdbId: number | null;
  tvdbId: number | null;
  anidbId: number | null;
  animePlanetId: string | null;
  anisearchId: number | null;
  livechartId: number | null;
  imdbId: string | null;
  season: number;
  type: 'movie' | 'tv';
  databases: ExternalDatabaseLink[];
}

let cacheByAnilistId: Map<number, FribbAnimeItem> | null = null;
let cacheByMalId: Map<number, number> | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

async function ensureFribbCache() {
  const now = Date.now();
  if (!cacheByAnilistId || !cacheByMalId || now - lastFetchTime > CACHE_TTL_MS) {
    try {
      const res = await fetch(
        'https://raw.githubusercontent.com/Fribb/anime-lists/master/anime-list-mini.json',
        {
          headers: { 'User-Agent': 'AnimeHouse/1.0' },
          signal: AbortSignal.timeout(10000),
          next: { revalidate: 86400 },
        }
      );
      if (res.ok) {
        const items = (await res.json()) as FribbAnimeItem[];
        const anilistIndex = new Map<number, FribbAnimeItem>();
        const malIndex = new Map<number, number>();
        for (const entry of items) {
          if (typeof entry.anilist_id === 'number') {
            anilistIndex.set(entry.anilist_id, entry);
            if (typeof entry.mal_id === 'number') {
              malIndex.set(entry.mal_id, entry.anilist_id);
            }
          }
        }
        cacheByAnilistId = anilistIndex;
        cacheByMalId = malIndex;
        lastFetchTime = now;
      }
    } catch (err) {
      console.warn('Falha ao atualizar base Fribb/anime-lists:', err);
    }
  }
}

export async function getAniListIdByMalId(malId: number): Promise<number | null> {
  if (!malId || isNaN(malId)) return null;
  await ensureFribbCache();
  return cacheByMalId?.get(malId) ?? null;
}

export async function getAnimeMapping(anilistId: number | string): Promise<AnimeMappingResult | null> {
  const numId = Number(anilistId);
  if (!numId || isNaN(numId)) return null;

  await ensureFribbCache();

  if (cacheByAnilistId) {
    const item = cacheByAnilistId.get(numId);
    if (item) {
      let tmdbId: number | null = null;
      if (typeof item.themoviedb_id === 'object' && item.themoviedb_id !== null) {
        tmdbId = item.themoviedb_id.tv || item.themoviedb_id.movie || null;
      } else if (typeof item.themoviedb_id === 'number') {
        tmdbId = item.themoviedb_id;
      }

      let imdbId: string | null = null;
      if (Array.isArray(item.imdb_id) && item.imdb_id.length > 0) {
        imdbId = item.imdb_id[0];
      } else if (typeof item.imdb_id === 'string') {
        imdbId = item.imdb_id;
      }

      let season = 1;
      if (typeof item.season === 'object' && item.season !== null) {
        season = item.season.tmdb || item.season.tvdb || 1;
      } else if (typeof item.season === 'number') {
        season = item.season;
      }

      const type = item.type === 'Movie' ? ('movie' as const) : ('tv' as const);
      const malId = item.mal_id ?? null;
      const kitsuId = item.kitsu_id ?? null;
      const tvdbId = item.thetvdb_id ?? null;
      const anidbId = item.anidb_id ?? null;
      const animePlanetId = item['anime-planet_id'] ? String(item['anime-planet_id']) : null;
      const anisearchId = item.anisearch_id ?? null;
      const livechartId = item.livechart_id ?? null;

      const databases: ExternalDatabaseLink[] = [];

      if (tvdbId) {
        databases.push({
          id: 'tvdb',
          name: 'TheTVDB',
          url: `https://thetvdb.com/dereferrer/series/${tvdbId}`,
          domain: 'thetvdb.com',
        });
      }
      if (anidbId) {
        databases.push({
          id: 'anidb',
          name: 'AniDB',
          url: `https://anidb.net/anime/${anidbId}`,
          domain: 'anidb.net',
        });
      }
      if (animePlanetId) {
        databases.push({
          id: 'anime-planet',
          name: 'Anime-Planet',
          url: `https://www.anime-planet.com/anime/${animePlanetId}`,
          domain: 'anime-planet.com',
        });
      }
      if (anisearchId) {
        databases.push({
          id: 'anisearch',
          name: 'aniSearch',
          url: `https://www.anisearch.com/anime/${anisearchId}`,
          domain: 'anisearch.com',
        });
      }
      if (livechartId) {
        databases.push({
          id: 'livechart',
          name: 'LiveChart.me',
          url: `https://www.livechart.me/anime/${livechartId}`,
          domain: 'livechart.me',
        });
      }
      if (imdbId) {
        databases.push({
          id: 'imdb',
          name: 'IMDb',
          url: `https://www.imdb.com/title/${imdbId}`,
          domain: 'imdb.com',
        });
      }

      return {
        anilistId: numId,
        malId,
        kitsuId,
        tmdbId,
        tvdbId,
        anidbId,
        animePlanetId,
        anisearchId,
        livechartId,
        imdbId,
        season,
        type,
        databases,
      };
    }
  }

  // Fallback: ARM API (kawaiioverflow/arm) quando o título ainda não consta no Fribb
  try {
    const armRes = await fetch(`https://arm.haglund.dev/api/v2/anilist?id=${numId}`, {
      headers: { 'User-Agent': 'AnimeHouse/1.0' },
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 86400 },
    });
    if (armRes.ok) {
      const arm = (await armRes.json()) as {
        mal?: number | null;
        anidb?: number | null;
        kitsu?: number | null;
        themoviedb?: number | null;
        thetvdb?: number | null;
        imdb?: string | null;
      };
      if (arm && (arm.mal || arm.themoviedb || arm.anidb || arm.kitsu || arm.imdb)) {
        const databases: ExternalDatabaseLink[] = [];
        if (arm.thetvdb) {
          databases.push({
            id: 'tvdb',
            name: 'TheTVDB',
            url: `https://thetvdb.com/dereferrer/series/${arm.thetvdb}`,
            domain: 'thetvdb.com',
          });
        }
        if (arm.anidb) {
          databases.push({
            id: 'anidb',
            name: 'AniDB',
            url: `https://anidb.net/anime/${arm.anidb}`,
            domain: 'anidb.net',
          });
        }
        return {
          anilistId: numId,
          malId: arm.mal ?? null,
          kitsuId: arm.kitsu ?? null,
          tmdbId: arm.themoviedb ?? null,
          tvdbId: arm.thetvdb ?? null,
          anidbId: arm.anidb ?? null,
          animePlanetId: null,
          anisearchId: null,
          livechartId: null,
          imdbId: arm.imdb ?? null,
          season: 1,
          type: 'tv',
          databases,
        };
      }
    }
  } catch {
    // Fallback silencioso
  }

  return null;
}
