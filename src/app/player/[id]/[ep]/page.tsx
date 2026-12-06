import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AniListAPI } from '@/lib/api';
import { AniSkipAPI } from '@/lib/aniskip';
import { getAnimeMapping } from '@/lib/server/anime-mapping';
import PlayerClient from '@/components/player/PlayerClient';

export const revalidate = 3600;

interface PlayerRouteParams {
  params: Promise<{ id: string; ep: string }>;
}

export async function generateMetadata({ params }: PlayerRouteParams): Promise<Metadata> {
  const { id, ep } = await params;
  const animeId = parseInt(id?.split('-')[0] || '0', 10);
  const currentEp = parseInt(ep, 10) || 1;
  if (!animeId || Number.isNaN(animeId)) {
    return { title: 'Player | Anime House' };
  }

  const anime = await AniListAPI.getDetails(animeId.toString());
  if (!anime) {
    return { title: 'Episódio não encontrado | Anime House' };
  }

  return {
    title: `${anime.title} - Episódio ${currentEp} | Anime House`,
    description: `Assista e confira o guia do Episódio ${currentEp} de ${anime.title} no Anime House.`,
  };
}

export default async function PlayerPage({ params }: PlayerRouteParams) {
  const { id, ep } = await params;
  const animeIdNum = parseInt(id?.split('-')[0] || '0', 10);
  const slug = id?.split('-').slice(1).join('-') || '';
  const currentEp = Math.max(1, parseInt(ep, 10) || 1);

  if (!animeIdNum || Number.isNaN(animeIdNum)) {
    notFound();
  }

  const [anime, mapping] = await Promise.all([
    AniListAPI.getDetails(animeIdNum.toString()),
    getAnimeMapping(animeIdNum),
  ]);

  if (!anime) {
    notFound();
  }

  const initialAniskip = anime.malId
    ? await AniSkipAPI.getSkipTimes(anime.malId, currentEp).catch(() => [])
    : [];

  return (
    <PlayerClient
      id={id}
      slug={slug}
      currentEp={currentEp}
      initialAnime={anime}
      initialTmdbId={mapping?.tmdbId ?? null}
      initialImdbId={mapping?.imdbId ?? null}
      initialSeason={mapping?.season ?? 1}
      initialAniskip={initialAniskip}
    />
  );
}
