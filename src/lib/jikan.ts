export interface AnimeThemesData {
  openings: string[];
  endings: string[];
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
