import { NextResponse } from 'next/server';
import { isSafePublicUrl } from '@/lib/security/ssrf';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

interface TraceMoeRawResult {
  anilist?: {
    id?: number;
    title?: {
      native?: string;
      romaji?: string;
      english?: string;
    };
    format?: string;
    genres?: string[];
    isAdult?: boolean;
  };
  filename?: string;
  episode?: number | string | null;
  from?: number;
  to?: number;
  similarity?: number;
  video?: string;
  image?: string;
}

interface AniListSeasonMeta {
  id: number;
  episodes: number | null;
  prequelEpisodes: number;
}

/**
 * Extrai número de episódio explícito no padrão S02E05 / 2x05 / Season 2 - 05 do filename.
 */
function extractSeasonEpisodeFromFilename(filename?: string): number | null {
  if (!filename) return null;
  const sxeMatch = filename.match(/\bS\d{1,2}E(\d{1,3})\b/i);
  if (sxeMatch) {
    const num = parseInt(sxeMatch[1], 10);
    if (num > 0) return num;
  }
  const altMatch = filename.match(/\b\d{1,2}x(\d{1,3})\b/i);
  if (altMatch) {
    const num = parseInt(altMatch[1], 10);
    if (num > 0) return num;
  }
  return null;
}

async function fetchSeasonMetadata(ids: number[]): Promise<Map<number, AniListSeasonMeta>> {
  const map = new Map<number, AniListSeasonMeta>();
  if (ids.length === 0) return map;

  const gql = `
    query ($ids: [Int]) {
      Page(perPage: 10) {
        media(id_in: $ids, type: ANIME) {
          id
          episodes
          relations {
            edges {
              relationType
              node {
                id
                type
                episodes
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: gql, variables: { ids } }),
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return map;

    const json = (await res.json()) as {
      data?: {
        Page?: {
          media?: Array<{
            id: number;
            episodes?: number | null;
            relations?: {
              edges?: Array<{
                relationType?: string;
                node?: { id?: number; type?: string; episodes?: number | null };
              }>;
            };
          }>;
        };
      };
    };

    for (const m of json.data?.Page?.media || []) {
      const prequels = (m.relations?.edges || []).filter(
        (e) => e.relationType === 'PREQUEL' && e.node?.type === 'ANIME'
      );
      const prequelEpisodes = prequels.reduce((acc, e) => acc + (e.node?.episodes || 0), 0);
      map.set(m.id, {
        id: m.id,
        episodes: m.episodes ?? null,
        prequelEpisodes,
      });
    }
  } catch {
    // Mantém os episódios originais caso a AniList falhe
  }

  return map;
}

async function mapTraceResults(rawList: TraceMoeRawResult[]) {
  const filtered = rawList.filter((item) => item.anilist?.id && !item.anilist?.isAdult);
  const uniqueIds = Array.from(new Set(filtered.map((item) => item.anilist!.id!))).slice(0, 10);
  const seasonMeta = await fetchSeasonMetadata(uniqueIds);

  const seenKeys = new Set<string>();
  const mapped: Array<{
    anilistId: number;
    title: string;
    nativeTitle: string;
    format: string;
    genres: string[];
    episode: number | null;
    from: number;
    to: number;
    similarity: number;
    videoUrl: string;
    imageUrl: string;
  }> = [];

  for (const item of filtered) {
    const anilistId = item.anilist!.id!;
    const titles = item.anilist?.title;
    const title =
      titles?.english || titles?.romaji || titles?.native || 'Anime Desconhecido';

    const rawEp = Number(item.episode);
    let episode: number | null = Number.isFinite(rawEp) && rawEp > 0 ? rawEp : null;

    // 1. Se o filename tiver S02E05 explícito, ele tem prioridade sobre numeração absoluta
    const explicitSeasonEp = extractSeasonEpisodeFromFilename(item.filename);
    if (explicitSeasonEp) {
      episode = explicitSeasonEp;
    } else if (episode !== null) {
      // 2. Se o episódio exceder o total da temporada atual, converte de numeração absoluta
      const meta = seasonMeta.get(anilistId);
      if (meta?.episodes && episode > meta.episodes && meta.prequelEpisodes > 0) {
        const relative = episode - meta.prequelEpisodes;
        if (relative >= 1 && relative <= meta.episodes) {
          episode = relative;
        }
      }
    }

    const dedupeKey = `${anilistId}:${episode ?? 'na'}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    mapped.push({
      anilistId,
      title,
      nativeTitle: titles?.native || '',
      format: item.anilist?.format || 'TV',
      genres: item.anilist?.genres?.slice(0, 3) || [],
      episode,
      from: Math.max(0, Math.floor(item.from || 0)),
      to: Math.max(0, Math.floor(item.to || 0)),
      similarity: Math.round((item.similarity || 0) * 1000) / 10,
      videoUrl: item.video || '',
      imageUrl: item.image || '',
    });

    if (mapped.length >= 6) break;
  }

  return mapped;
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';

    let traceResponse: Response;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('image');

      if (!(file instanceof File)) {
        return NextResponse.json({ error: 'Envie uma imagem válida.' }, { status: 400 });
      }

      if (!ALLOWED_MIME_TYPES.has(file.type)) {
        return NextResponse.json(
          { error: 'Formato não suportado. Use PNG, JPG, WebP ou GIF.' },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: 'A imagem deve ter no máximo 5 MB.' },
          { status: 413 }
        );
      }

      const upstreamForm = new FormData();
      upstreamForm.append('image', file, file.name || 'scene.jpg');

      traceResponse = await fetch('https://api.trace.moe/search?anilistInfo&cutBorders', {
        method: 'POST',
        body: upstreamForm,
        signal: AbortSignal.timeout(12000),
      });
    } else {
      const body = await request.json().catch(() => null);
      const imageUrl = typeof body?.url === 'string' ? body.url.trim() : '';

      const urlCheck = isSafePublicUrl(imageUrl);
      if (!urlCheck.valid) {
        return NextResponse.json(
          { error: urlCheck.error || 'URL de imagem inválida.' },
          { status: 400 }
        );
      }

      traceResponse = await fetch(
        `https://api.trace.moe/search?anilistInfo&cutBorders&url=${encodeURIComponent(
          imageUrl
        )}`,
        {
          signal: AbortSignal.timeout(12000),
        }
      );
    }

    if (!traceResponse.ok) {
      const errText = await traceResponse.text().catch(() => '');
      return NextResponse.json(
        { error: 'Não foi possível analisar esta imagem no momento.', details: errText.slice(0, 200) },
        { status: 502 }
      );
    }

    const traceData = (await traceResponse.json()) as {
      result?: TraceMoeRawResult[];
    };

    const results = await mapTraceResults(traceData.result || []);
    return NextResponse.json({ results });
  } catch (error) {
    console.error('TRACE_MOE_ERROR:', error);
    return NextResponse.json(
      { error: 'Erro interno ao processar a busca por cena.' },
      { status: 500 }
    );
  }
}
