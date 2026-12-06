import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/server/ratelimit';

const ALLOWED_REASONS = new Set([
  'wrong_episode',
  'audio_subtitles',
  'broken_player',
  'other',
]);

export async function POST(request: Request) {
  const rl = await checkRateLimit(request, 'api:report', 10, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Muitas requisições. Tente novamente em instantes.' },
      { status: 429, headers: rl.headers }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
    }

    const animeId = Number(body.animeId);
    const episode = Number(body.episode);
    const reason = typeof body.reason === 'string' ? body.reason : '';
    const animeTitle =
      typeof body.animeTitle === 'string' ? body.animeTitle.trim().slice(0, 140) : '';
    const sourceId =
      typeof body.sourceId === 'string' ? body.sourceId.trim().slice(0, 50) : 'unknown';
    const details =
      typeof body.details === 'string' ? body.details.trim().slice(0, 300) : '';

    if (!Number.isFinite(animeId) || animeId <= 0 || !Number.isFinite(episode) || episode <= 0) {
      return NextResponse.json({ error: 'Anime ou episódio inválido.' }, { status: 400 });
    }

    if (!ALLOWED_REASONS.has(reason)) {
      return NextResponse.json({ error: 'Motivo inválido.' }, { status: 400 });
    }

    const reportId = `rep_${Date.now().toString(36)}`;
    console.info('[EPISODE_REPORT]', {
      reportId,
      animeId,
      animeTitle,
      episode,
      sourceId,
      reason,
      details: details || undefined,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, reportId });
  } catch (error) {
    console.error('EPISODE_REPORT_ERROR:', error);
    return NextResponse.json({ error: 'Falha ao enviar reporte.' }, { status: 500 });
  }
}
