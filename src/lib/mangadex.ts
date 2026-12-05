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
    )}&limit=1&order[relevance]=desc`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'AnimeHouse/1.0',
      },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86400 },
    });

    if (!res.ok) return null;

    const json = await res.json();
    const manga = json?.data?.[0];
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
