export interface AnimeThemesData {
  openings: string[];
  endings: string[];
}

export interface EpisodeGuideData {
  totalAnalyzed: number;
  canonCount: number;
  fillerEpisodes: number[];
  recapEpisodes: number[];
  hasMorePages: boolean;
}

export async function getAnimeThemes(malId?: number | null): Promise<AnimeThemesData | null> {
  if (!malId || !Number.isFinite(malId)) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/themes`, {
      next: { revalidate: 86400 },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return null;

    const json = (await res.json()) as {
      data?: { openings?: string[]; endings?: string[] };
    };

    const openings = json.data?.openings ?? [];
    const endings = json.data?.endings ?? [];

    if (openings.length === 0 && endings.length === 0) return null;

    return { openings, endings };
  } catch {
    return null;
  }
}

export async function getAnimeEpisodeGuide(malId?: number | null): Promise<EpisodeGuideData | null> {
  if (!malId || !Number.isFinite(malId)) return null;

  try {
    const fillerEpisodes: number[] = [];
    const recapEpisodes: number[] = [];
    let totalAnalyzed = 0;
    let hasMorePages = false;

    // Busca até 3 páginas (até 300 episódios) para respeitar rate-limit da Jikan API
    for (let page = 1; page <= 3; page++) {
      const res = await fetch(`https://api.jikan.moe/v4/anime/${malId}/episodes?page=${page}`, {
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(3500),
      });

      if (!res.ok) break;

      const json = (await res.json()) as {
        data?: Array<{
          mal_id: number;
          filler?: boolean;
          recap?: boolean;
        }>;
        pagination?: {
          has_next_page?: boolean;
        };
      };

      const list = json.data ?? [];
      if (list.length === 0) break;

      for (const ep of list) {
        totalAnalyzed++;
        if (ep.filler) fillerEpisodes.push(ep.mal_id);
        else if (ep.recap) recapEpisodes.push(ep.mal_id);
      }

      if (!json.pagination?.has_next_page) {
        hasMorePages = false;
        break;
      }

      if (page === 3) {
        hasMorePages = true;
      }
    }

    if (totalAnalyzed === 0) return null;

    const canonCount = Math.max(0, totalAnalyzed - fillerEpisodes.length - recapEpisodes.length);

    return {
      totalAnalyzed,
      canonCount,
      fillerEpisodes,
      recapEpisodes,
      hasMorePages,
    };
  } catch {
    return null;
  }
}
