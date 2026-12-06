import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import { z } from 'zod';
import { env } from '@/env';
import { checkRateLimit } from '@/lib/server/ratelimit';

const REACTION_KEYS = ['epic', 'emotional', 'twist', 'funny'] as const;
export type ReactionKey = (typeof REACTION_KEYS)[number];

const memoryReactions = new Map<string, Record<ReactionKey, number>>();

const redis =
  env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN
    ? new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      })
    : null;

const postSchema = z.object({
  animeId: z.coerce.number().int().positive(),
  episode: z.coerce.number().int().positive(),
  reaction: z.enum(REACTION_KEYS),
  previousReaction: z.enum(REACTION_KEYS).nullable().optional(),
});

function getRedisKey(animeId: number, episode: number): string {
  return `ah:reactions:${animeId}:${episode}`;
}

function emptyCounts(): Record<ReactionKey, number> {
  return { epic: 0, emotional: 0, twist: 0, funny: 0 };
}

async function readCounts(animeId: number, episode: number): Promise<Record<ReactionKey, number>> {
  const key = getRedisKey(animeId, episode);
  if (redis) {
    try {
      const data = await redis.hgetall<Record<string, number | string>>(key);
      const counts = emptyCounts();
      if (data) {
        for (const k of REACTION_KEYS) {
          counts[k] = Math.max(0, Number(data[k]) || 0);
        }
      }
      return counts;
    } catch (err) {
      console.warn('Redis reactions read fallback:', err);
    }
  }
  return { ...(memoryReactions.get(key) || emptyCounts()) };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const animeId = Number(searchParams.get('animeId'));
  const episode = Number(searchParams.get('episode'));

  if (!Number.isInteger(animeId) || animeId <= 0 || !Number.isInteger(episode) || episode <= 0) {
    return NextResponse.json({ counts: emptyCounts() }, { status: 400 });
  }

  const counts = await readCounts(animeId, episode);
  return NextResponse.json({ counts });
}

export async function POST(request: Request) {
  const rl = await checkRateLimit(request, 'reactions', 30, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Muitas reações em sequência. Aguarde alguns segundos.' },
      { status: 429, headers: rl.headers }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'JSON inválido.' }, { status: 400 });
  }

  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Parâmetros inválidos.' }, { status: 400 });
  }

  const { animeId, episode, reaction, previousReaction } = parsed.data;
  const key = getRedisKey(animeId, episode);

  if (redis) {
    try {
      if (previousReaction && previousReaction === reaction) {
        const nextVal = await redis.hincrby(key, reaction, -1);
        if (nextVal < 0) await redis.hset(key, { [reaction]: 0 });
      } else {
        if (previousReaction && previousReaction !== reaction) {
          const prevVal = await redis.hincrby(key, previousReaction, -1);
          if (prevVal < 0) await redis.hset(key, { [previousReaction]: 0 });
        }
        await redis.hincrby(key, reaction, 1);
      }
      const counts = await readCounts(animeId, episode);
      return NextResponse.json({ counts }, { headers: rl.headers });
    } catch (err) {
      console.warn('Redis reactions write fallback:', err);
    }
  }

  const current = { ...(memoryReactions.get(key) || emptyCounts()) };
  if (previousReaction && previousReaction === reaction) {
    current[reaction] = Math.max(0, current[reaction] - 1);
  } else {
    if (previousReaction && previousReaction !== reaction) {
      current[previousReaction] = Math.max(0, current[previousReaction] - 1);
    }
    current[reaction] += 1;
  }
  memoryReactions.set(key, current);

  return NextResponse.json({ counts: current }, { headers: rl.headers });
}
