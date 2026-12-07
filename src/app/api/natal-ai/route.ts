import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/server/ratelimit';
import { askNatalAiRecommendation } from '@/lib/server/natal-ai';

export async function POST(request: Request) {
  const rl = await checkRateLimit(request, 'api:natal-ai', 10, 60);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Muitas consultas em sequência. Aguarde alguns segundos.' },
      { status: 429, headers: rl.headers }
    );
  }

  const body = await request.json().catch(() => null);
  const mood = typeof body?.mood === 'string' ? body.mood.trim() : '';

  if (!mood || mood.length < 2) {
    return NextResponse.json(
      { error: 'Descreva o tipo de anime ou filme que você quer assistir.' },
      { status: 400 }
    );
  }

  const picks = await askNatalAiRecommendation(mood);
  return NextResponse.json({ picks }, { headers: rl.headers });
}
