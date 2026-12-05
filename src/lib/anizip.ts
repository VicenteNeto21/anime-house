export interface AniZipEpisode {
  episodeNumber: number;
  title: string;
  thumbnail?: string;
  airDate?: string;
  runtime?: number;
}

interface RawAniZipEpisode {
  episodeNumber?: number;
  episode?: string;
  title?: Record<string, string>;
  image?: string;
  airDate?: string;
  airdate?: string;
  runtime?: number;
}

function pickEpisodeTitle(titles?: Record<string, string>): {
  text: string;
  isPortuguese: boolean;
} {
  if (!titles) return { text: '', isPortuguese: false };

  const entries = Object.entries(titles).reduce<Record<string, string>>((acc, [k, v]) => {
    if (typeof v === 'string' && v.trim()) {
      acc[k.toLowerCase()] = v.trim();
    }
    return acc;
  }, {});

  const ptTitle = entries['pt-br'] || entries['pt'];
  if (ptTitle) {
    return { text: ptTitle, isPortuguese: true };
  }

  const fallback =
    entries['en'] || entries['x-jat'] || entries['ja'] || Object.values(entries)[0] || '';
  return { text: fallback, isPortuguese: false };
}

export async function translateBatchToPtBr(texts: string[]): Promise<string[]> {
  if (texts.length === 0) return [];

  const CHUNK_SIZE = 40;
  const results = [...texts];

  for (let i = 0; i < texts.length; i += CHUNK_SIZE) {
    const chunk = texts.slice(i, i + CHUNK_SIZE).map((t) => t.replace(/\r?\n/g, ' ').trim());
    const joined = chunk.join('\n');
    if (!joined.trim() || joined.length > 4500) continue;

    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=pt&dt=t&q=${encodeURIComponent(
        joined
      )}`;

      const res = await fetch(url, {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      });

      if (!res.ok) continue;

      const data = (await res.json()) as Array<Array<[string]>>;
      const translatedJoined = Array.isArray(data?.[0])
        ? data[0].map((item) => item[0] || '').join('')
        : '';

      const translatedLines = translatedJoined.split('\n');
      if (translatedLines.length === chunk.length) {
        for (let j = 0; j < chunk.length; j++) {
          const line = translatedLines[j]?.trim();
          if (line) {
            results[i + j] = line;
          }
        }
      }
    } catch {
      // Mantém títulos originais em caso de falha na tradução
    }
  }

  return results;
}

export async function getAniZipEpisodes(
  anilistId: number | string
): Promise<AniZipEpisode[]> {
  const numId = Number(anilistId);
  if (!Number.isFinite(numId) || numId <= 0) return [];

  try {
    const res = await fetch(`https://api.ani.zip/mappings?anilist_id=${numId}`, {
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });

    if (!res.ok) return [];

    const data = (await res.json()) as {
      episodes?: Record<string, RawAniZipEpisode>;
    };

    if (!data?.episodes || typeof data.episodes !== 'object') return [];

    const parsed: Array<AniZipEpisode & { needsTranslation: boolean }> = [];
    for (const raw of Object.values(data.episodes)) {
      const epNum = Number(raw.episodeNumber ?? raw.episode);
      if (!Number.isFinite(epNum) || epNum <= 0) continue;

      const picked = pickEpisodeTitle(raw.title);
      parsed.push({
        episodeNumber: epNum,
        title: picked.text,
        thumbnail: raw.image || undefined,
        airDate: raw.airDate || raw.airdate || undefined,
        runtime: raw.runtime || undefined,
        needsTranslation: Boolean(picked.text) && !picked.isPortuguese,
      });
    }

    parsed.sort((a, b) => a.episodeNumber - b.episodeNumber);

    const toTranslateIndices = parsed
      .map((ep, idx) => (ep.needsTranslation ? idx : -1))
      .filter((idx) => idx !== -1);

    if (toTranslateIndices.length > 0) {
      const sourceTexts = toTranslateIndices.map((idx) => parsed[idx].title);
      const translated = await translateBatchToPtBr(sourceTexts);
      toTranslateIndices.forEach((epIdx, tIdx) => {
        if (translated[tIdx]) {
          parsed[epIdx].title = translated[tIdx];
        }
      });
    }

    return parsed.map(({ needsTranslation: _ignored, ...ep }) => ep);
  } catch {
    return [];
  }
}
