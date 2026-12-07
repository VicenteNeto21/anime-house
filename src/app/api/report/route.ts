import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import { env } from '@/env';
import { checkRateLimit } from '@/lib/server/ratelimit';

const ALLOWED_REASONS = new Set([
  'wrong_episode',
  'audio_subtitles',
  'broken_player',
  'other',
]);

export type ServerHealthStatus = 'green' | 'yellow' | 'red';

const memoryReports = new Map<string, number>();

const redis =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

const HEALTH_HASH_KEY = 'ah:server_reports_24h';

function classifyCount(count: number): ServerHealthStatus {
  if (count >= 5) return 'red';
  if (count >= 2) return 'yellow';
  return 'green';
}

export async function GET() {
  const counts: Record<string, number> = {};

  if (redis) {
    try {
      const data = await redis.hgetall<Record<string, number | string>>(HEALTH_HASH_KEY);
      if (data) {
        for (const [k, v] of Object.entries(data)) {
          counts[k] = Math.max(0, Number(v) || 0);
        }
      }
    } catch (err) {
      console.warn('Redis server health read fallback:', err);
    }
  } else {
    for (const [k, v] of memoryReports.entries()) {
      counts[k] = v;
    }
  }

  const health: Record<string, ServerHealthStatus> = {};
  for (const [sourceId, count] of Object.entries(counts)) {
    health[sourceId] = classifyCount(count);
  }

  return NextResponse.json(
    { health, counts },
    { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30' } }
  );
}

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
      typeof body.sourceId === 'string' && body.sourceId.trim()
        ? body.sourceId.trim().slice(0, 50)
        : 'unknown';
    const details =
      typeof body.details === 'string' ? body.details.trim().slice(0, 300) : '';

    if (!Number.isFinite(animeId) || animeId <= 0 || !Number.isFinite(episode) || episode <= 0) {
      return NextResponse.json({ error: 'Anime ou episódio inválido.' }, { status: 400 });
    }

    if (!ALLOWED_REASONS.has(reason)) {
      return NextResponse.json({ error: 'Motivo inválido.' }, { status: 400 });
    }

    if (sourceId !== 'unknown') {
      if (redis) {
        try {
          await redis.hincrby(HEALTH_HASH_KEY, sourceId, 1);
          await redis.expire(HEALTH_HASH_KEY, 86400);
        } catch (err) {
          console.warn('Redis server health write fallback:', err);
          memoryReports.set(sourceId, (memoryReports.get(sourceId) || 0) + 1);
        }
      } else {
        memoryReports.set(sourceId, (memoryReports.get(sourceId) || 0) + 1);
      }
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
