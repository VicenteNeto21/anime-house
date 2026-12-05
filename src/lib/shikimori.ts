export interface ShikimoriScreenshot {
  original: string;
  preview: string;
}

interface RawShikimoriScreenshot {
  original?: string;
  preview?: string;
}

function toAbsoluteUrl(path?: string): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `https://shikimori.one${path.startsWith('/') ? '' : '/'}${path}`;
}

export async function getShikimoriScreenshots(
  malId?: number | string
): Promise<ShikimoriScreenshot[]> {
  const numId = Number(malId);
  if (!Number.isFinite(numId) || numId <= 0) return [];

  try {
    const res = await fetch(`https://shikimori.one/api/animes/${numId}/screenshots`, {
      headers: {
        'User-Agent': 'AnimeHouse/1.0',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });

    if (!res.ok) return [];

    const data = (await res.json()) as RawShikimoriScreenshot[];
    if (!Array.isArray(data)) return [];

    return data
      .filter((item) => item.original || item.preview)
      .slice(0, 8)
      .map((item) => ({
        original: toAbsoluteUrl(item.original || item.preview),
        preview: toAbsoluteUrl(item.preview || item.original),
      }));
  } catch {
    return [];
  }
}
