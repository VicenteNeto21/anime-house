import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const INTERNAL_TO_MAL_STATUS: Record<string, string> = {
  CURRENT: 'watching',
  COMPLETED: 'completed',
  PLANNING: 'plan_to_watch',
  PAUSED: 'on_hold',
  DROPPED: 'dropped',
};

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  const provider = (session as { provider?: string } | null)?.provider;
  const accessToken = (session as { accessToken?: string } | null)?.accessToken;

  if (provider !== 'myanimelist' || !accessToken) {
    return NextResponse.json({ error: 'Sessão MyAnimeList ausente ou expirada' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      malId?: unknown;
      status?: unknown;
      progress?: unknown;
      score?: unknown;
    };

    const malId = Number(body.malId);
    if (!Number.isInteger(malId) || malId <= 0) {
      return NextResponse.json({ error: 'malId inválido' }, { status: 400 });
    }

    const params = new URLSearchParams();
    if (typeof body.status === 'string' && INTERNAL_TO_MAL_STATUS[body.status]) {
      params.set('status', INTERNAL_TO_MAL_STATUS[body.status]);
    }
    if (typeof body.progress === 'number' && Number.isFinite(body.progress) && body.progress >= 0) {
      params.set('num_watched_episodes', String(Math.floor(body.progress)));
    }
    if (typeof body.score === 'number' && Number.isFinite(body.score) && body.score >= 0 && body.score <= 10) {
      params.set('score', String(Math.round(body.score)));
    }

    const malRes = await fetch(`https://api.myanimelist.net/v2/anime/${malId}/my_list_status`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: params.toString(),
      signal: AbortSignal.timeout(8000),
    });

    const data = await malRes.json();
    if (!malRes.ok) {
      return NextResponse.json(
        { error: 'Falha ao atualizar lista no MyAnimeList', details: data },
        { status: malRes.status }
      );
    }

    return NextResponse.json({
      ok: true,
      progress: data.num_watched_episodes,
      score: data.score,
      status: data.status,
    });
  } catch (error) {
    console.error('MAL_LIST_UPDATE_ERROR:', error);
    return NextResponse.json(
      { error: 'Erro interno ao atualizar lista do MyAnimeList' },
      { status: 500 }
    );
  }
}
