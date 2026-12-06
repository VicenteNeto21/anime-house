import { env } from '@/env';
import { translateBatchToPtBr } from '@/lib/anizip';

interface AniZipEpisodeOverview {
  episodeNumber?: number;
  episode?: string;
  overview?: string;
  summary?: string;
}

/**
 * Busca a sinopse de um único episódio em PT-BR (TMDB PT-BR ou Ani.zip traduzido).
 * Retorna null rapidamente se indisponível para não atrasar o SSR do player.
 */
export async function getEpisodeSynopsis(
  anilistId: number,
  episodeNumber: number,
  tmdbId?: string | number | null,
  season = 1
): Promise<string | null> {
  // 1. Tenta TMDB em PT-BR primeiro (já vem traduzido nativamente)
  if (tmdbId && env.TMDB_API_KEY) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/tv/${tmdbId}/season/${season}/episode/${episodeNumber}?api_key=${env.TMDB_API_KEY}&language=pt-BR`,
        {
          signal: AbortSignal.timeout(2500),
          next: { revalidate: 86400 },
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { overview?: string };
        const text = data.overview?.trim();
        if (text) return text;
      }
    } catch {
      // Fallback para Ani.zip
    }
  }

  // 2. Fallback: Ani.zip + tradução PT-BR
  try {
    const res = await fetch(`https://api.ani.zip/mappings?anilist_id=${anilistId}`, {
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      episodes?: Record<string, AniZipEpisodeOverview>;
    };
    const entries = Object.values(data.episodes || {});
    const match = entries.find(
      (ep) => Number(ep.episodeNumber ?? ep.episode) === episodeNumber
    );
    const rawOverview = (match?.overview || match?.summary || '').trim();
    if (!rawOverview) return null;

    const [translated] = await translateBatchToPtBr([rawOverview]);
    return (translated || rawOverview).trim();
  } catch {
    return null;
  }
}
