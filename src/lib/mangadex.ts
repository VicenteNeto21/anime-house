import { findBestMatch } from '@/lib/similarity';

export interface MangaDexInfo {
  id: string;
  url: string;
  status?: string;
  lastChapter?: string;
  lastVolume?: string;
}

const STATUS_PT: Record<string, string> = {
  ongoing: 'Em publicação',
  completed: 'Concluído',
  hiatus: 'Em hiato',
  cancelled: 'Cancelado',
};

export async function getMangaDexInfo(title: string): Promise<MangaDexInfo | null> {
  const cleanTitle = title?.trim();
  if (!cleanTitle) return null;

  try {
    const url = `https://api.mangadex.org/manga?title=${encodeURIComponent(
      cleanTitle
    )}&limit=5&order[relevance]=desc`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'AnimeHouse/1.0',
      },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });

    if (!res.ok) return null;

    type MangaDexRawItem = {
      id?: string;
      attributes?: {
        status?: string;
        lastChapter?: string;
        lastVolume?: string;
        title?: Record<string, string>;
        altTitles?: Array<Record<string, string>>;
      };
    };

    const json = (await res.json()) as { data?: MangaDexRawItem[] };
    const candidates = Array.isArray(json?.data) ? json.data : [];
    const match = findBestMatch(
      cleanTitle,
      candidates,
      (item) => [
        ...Object.values(item.attributes?.title || {}),
        ...(item.attributes?.altTitles || []).flatMap((alt) => Object.values(alt)),
      ],
      0.55
    );
    const manga = match?.item || candidates[0];
    if (!manga?.id) return null;

    const attrs = manga.attributes || {};
    return {
      id: manga.id,
      url: `https://mangadex.org/title/${manga.id}`,
      status: attrs.status ? STATUS_PT[attrs.status] || attrs.status : undefined,
      lastChapter: attrs.lastChapter || undefined,
      lastVolume: attrs.lastVolume || undefined,
    };
  } catch {
    return null;
  }
}
