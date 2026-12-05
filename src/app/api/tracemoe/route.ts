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
  episode?: number | string | null;
  from?: number;
  to?: number;
  similarity?: number;
  video?: string;
  image?: string;
}

function mapTraceResults(rawList: TraceMoeRawResult[]) {
  return rawList
    .filter((item) => item.anilist?.id && !item.anilist?.isAdult)
    .slice(0, 6)
    .map((item) => {
      const titles = item.anilist?.title;
      const title =
        titles?.english || titles?.romaji || titles?.native || 'Anime Desconhecido';
      const epNum = Number(item.episode);

      return {
        anilistId: item.anilist!.id!,
        title,
        nativeTitle: titles?.native || '',
        format: item.anilist?.format || 'TV',
        genres: item.anilist?.genres?.slice(0, 3) || [],
        episode: Number.isFinite(epNum) && epNum > 0 ? epNum : null,
        from: Math.max(0, Math.floor(item.from || 0)),
        to: Math.max(0, Math.floor(item.to || 0)),
        similarity: Math.round((item.similarity || 0) * 1000) / 10,
        videoUrl: item.video || '',
        imageUrl: item.image || '',
      };
    });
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

    const data = (await traceResponse.json()) as {
      error?: string;
      result?: TraceMoeRawResult[];
    };

    if (data.error) {
      return NextResponse.json({ error: data.error }, { status: 400 });
    }

    const results = mapTraceResults(data.result || []);
    return NextResponse.json({ results });
  } catch (error) {
    console.error('TRACE_MOE_ERROR:', error);
    return NextResponse.json(
      { error: 'Erro interno ao consultar o reconhecimento de cena.' },
      { status: 500 }
    );
  }
}
