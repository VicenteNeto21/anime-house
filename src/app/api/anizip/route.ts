import { NextResponse } from 'next/server';
import { mapAniListToEpisodes } from '@/lib/server/episode-mapper';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const anilistId = searchParams.get('anilistId');

  if (!anilistId || !/^\d+$/.test(anilistId)) {
    return NextResponse.json({ episodes: [], source: 'none' }, { status: 400 });
  }

  const { episodes, source } = await mapAniListToEpisodes(anilistId);
  return NextResponse.json(
    { episodes, source },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
      },
    }
  );
}
