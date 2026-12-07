import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AniListAPI } from '@/lib/api';
import { AniSkipAPI } from '@/lib/aniskip';
import { getAnimeEpisodeGuide } from '@/lib/jikan';
import { getAnimeMapping } from '@/lib/server/anime-mapping';
import { getEpisodeSynopsis } from '@/lib/server/episode-synopsis';
import PlayerV2Client from '@/components/player/PlayerV2Client';

export const revalidate = 3600;

interface PlayerV2Params {
  params: Promise<{ id: string; ep: string }>;
}

export async function generateMetadata({ params }: PlayerV2Params): Promise<Metadata> {
  const { id, ep } = await params;
  const animeId = parseInt(id?.split('-')[0] || '0', 10);
  const currentEp = parseInt(ep, 10) || 1;
  if (!animeId || Number.isNaN(animeId)) {
    return { title: 'Player v2 | Anime House' };
  }

  const anime = await AniListAPI.getDetails(animeId.toString());
  if (!anime) {
    return { title: 'Episódio não encontrado | Anime House' };
  }

  return {
    title: `${anime.title} - Episódio ${currentEp} (Prévia v2) | Anime House`,
    description: `Assista ao Episódio ${currentEp} de ${anime.title} no novo layout Player v2.`,
  };
}

export default async function PlayerV2Page({ params }: PlayerV2Params) {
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

  const [initialAniskip, episodeGuide, episodeSynopsis] = await Promise.all([
    anime.malId ? AniSkipAPI.getSkipTimes(anime.malId, currentEp).catch(() => []) : Promise.resolve([]),
    anime.malId ? getAnimeEpisodeGuide(anime.malId).catch(() => null) : Promise.resolve(null),
    getEpisodeSynopsis(animeIdNum, currentEp, mapping?.tmdbId, mapping?.season ?? 1).catch(() => null),
  ]);

  const episodeStatus: 'canon' | 'filler' | 'recap' | null = episodeGuide
    ? episodeGuide.fillerEpisodes.includes(currentEp)
      ? 'filler'
      : episodeGuide.recapEpisodes.includes(currentEp)
        ? 'recap'
        : episodeGuide.totalAnalyzed >= currentEp
          ? 'canon'
          : null
    : null;

  return (
    <PlayerV2Client
      id={id}
      slug={slug}
      currentEp={currentEp}
      initialAnime={anime}
      initialTmdbId={mapping?.tmdbId ?? null}
      initialImdbId={mapping?.imdbId ?? null}
      initialSeason={mapping?.season ?? 1}
      initialAniskip={initialAniskip}
      episodeStatus={episodeStatus}
      episodeSynopsis={episodeSynopsis}
    />
  );
}
