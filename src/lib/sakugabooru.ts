export interface SakugaClip {
  id: number;
  previewUrl: string;
  videoUrl: string;
  postUrl: string;
}

interface RawSakugaPost {
  id?: number;
  preview_url?: string;
  file_url?: string;
  file_ext?: string;
  rating?: string;
}

function toSakugaTag(title: string): string {
  return title
    .toLowerCase()
    .replace(/[:!?.,'"()\[\]]+/g, ' ')
    .replace(/\b(season|part|cour)\s*\d+\b/gi, '')
    .trim()
    .replace(/\s+/g, '_');
}

export async function getSakugaClips(titles: Array<string | undefined>): Promise<SakugaClip[]> {
  const candidates = Array.from(
    new Set(titles.filter((t): t is string => Boolean(t && t.trim())).map(toSakugaTag))
  ).filter((tag) => tag.length >= 3);

  for (const tag of candidates.slice(0, 2)) {
    try {
      const url = `https://www.sakugabooru.com/post.json?tags=${encodeURIComponent(
        `${tag} rating:safe`
      )}&limit=4`;

      const res = await fetch(url, {
        headers: { 'User-Agent': 'AnimeHouse/1.0' },
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 86400 },
      });

      if (!res.ok) continue;

      const data = (await res.json()) as RawSakugaPost[];
      if (!Array.isArray(data) || data.length === 0) continue;

      const clips = data
        .filter(
          (p) =>
            p.id &&
            p.rating === 's' &&
            p.preview_url &&
            p.file_url &&
            (p.file_ext === 'mp4' || p.file_ext === 'webm')
        )
        .slice(0, 4)
        .map((p) => ({
          id: p.id!,
          previewUrl: p.preview_url!,
          videoUrl: p.file_url!,
          postUrl: `https://www.sakugabooru.com/post/show/${p.id}`,
        }));

      if (clips.length > 0) return clips;
    } catch {
      // Tenta próximo candidato silenciosamente
    }
  }

  return [];
}
