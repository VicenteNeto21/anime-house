import { NextResponse } from 'next/server';
import { getAniZipEpisodes } from '@/lib/anizip';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const anilistId = searchParams.get('anilistId');

  if (!anilistId || !/^\d+$/.test(anilistId)) {
    return NextResponse.json({ episodes: [] }, { status: 400 });
  }

  const episodes = await getAniZipEpisodes(anilistId);
  return NextResponse.json(
    { episodes },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=3600',
      },
    }
  );
}
