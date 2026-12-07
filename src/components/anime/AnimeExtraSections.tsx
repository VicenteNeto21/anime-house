import type { Anime } from '@/lib/api';
import { translateBatchToPtBr } from '@/lib/anizip';
import { mapAniListToEpisodes } from '@/lib/server/episode-mapper';
import { getAnimeThemes, getAnimeEpisodeGuide } from '@/lib/jikan';
import { getMangaDexInfo } from '@/lib/mangadex';
import { getMultiSourceStats } from '@/lib/multiSource';
import { getShikimoriScreenshots } from '@/lib/shikimori';
import { getSakugaClips } from '@/lib/sakugabooru';
import EpisodeList from './EpisodeList';
import MultiSourceStats from './MultiSourceStats';
import AnimeThemes from './AnimeThemes';
import AnimeFillerGuide from './AnimeFillerGuide';
import AnimeScreenshots from './AnimeScreenshots';
import AnimeSakuga from './AnimeSakuga';
import AnimeAdaptationCard, { type EnrichedAdaptation } from './AnimeAdaptationCard';

export function ExtraSectionSkeleton({ title }: { title: string }) {
  return (
    <div
      aria-label={`Carregando ${title}`}
      className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 animate-pulse"
    >
      <div className="h-5 w-48 bg-slate-800 rounded-lg mb-6" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="h-20 bg-slate-800/70 rounded-2xl" />
        <div className="h-20 bg-slate-800/70 rounded-2xl" />
        <div className="h-20 bg-slate-800/70 rounded-2xl" />
        <div className="h-20 bg-slate-800/70 rounded-2xl" />
      </div>
    </div>
  );
}

export async function EpisodesSection({
  animeId,
  animeTitle,
  totalEpisodes,
  animePoster,
  streamingEpisodes,
}: {
  animeId: number;
  animeTitle: string;
  totalEpisodes: number;
  animePoster?: string;
  streamingEpisodes?: Anime['streamingEpisodes'];
}) {
  const { episodes: aniZipEps } = await mapAniListToEpisodes(animeId, [animeTitle]);

  // Se não houver títulos vindos do Ani.zip mas houver títulos da AniList, traduzir em lote para PT-BR
  const fallbackIndices: number[] = [];
  const fallbackTexts: string[] = [];

  const mergedEpisodes = Array.from({ length: totalEpisodes }, (_, i) => {
    const epNum = i + 1;
    const existing = streamingEpisodes?.[i];
    const zip = aniZipEps.find((e) => e.episodeNumber === epNum);

    if (!zip?.title && existing?.title) {
      const cleanExisting = existing.title
        .replace(/^Episode\s+\d+\s*[-:]\s*/i, '')
        .replace(/^Ep\s+\d+\s*[-:]\s*/i, '')
        .trim();
      if (cleanExisting) {
        fallbackIndices.push(i);
        fallbackTexts.push(cleanExisting);
      }
    }

    return {
      title: zip?.title
        ? `Episode ${epNum} - ${zip.title}`
        : existing?.title || `Episódio ${epNum}`,
      thumbnail: existing?.thumbnail || zip?.thumbnail || '',
      url: existing?.url || '',
    };
  });

  if (fallbackTexts.length > 0) {
    const translated = await translateBatchToPtBr(fallbackTexts);
    fallbackIndices.forEach((epIdx, tIdx) => {
      if (translated[tIdx]) {
        mergedEpisodes[epIdx].title = `Episode ${epIdx + 1} - ${translated[tIdx]}`;
      }
    });
  }

  const hasAnyThumbnail = mergedEpisodes.some((e) => Boolean(e.thumbnail));

  return (
    <EpisodeList
      animeId={animeId}
      animeTitle={animeTitle}
      totalEpisodes={totalEpisodes}
      animePoster={animePoster}
      streamingEpisodes={hasAnyThumbnail ? mergedEpisodes : streamingEpisodes}
    />
  );
}

export async function AdaptationSection({
  adaptations,
  source,
}: {
  adaptations?: Anime['adaptations'];
  source?: string;
}) {
  if (!adaptations || adaptations.length === 0) return null;

  const enriched: EnrichedAdaptation[] = await Promise.all(
    adaptations.map(async (item, idx) => {
      const mangadex = idx < 2 ? await getMangaDexInfo(item.title) : null;
      return { ...item, mangadex };
    })
  );

  return <AnimeAdaptationCard adaptations={enriched} source={source} />;
}

export async function MultiSourceSection({ anime }: { anime: Anime }) {
  const multiData = await getMultiSourceStats(anime);
  return <MultiSourceStats sources={multiData.sources} databases={multiData.databases} />;
}

export async function ThemesSection({
  malId,
  animeTitle,
}: {
  malId?: number;
  animeTitle: string;
}) {
  if (!malId) return null;
  const themes = await getAnimeThemes(malId);
  return <AnimeThemes themes={themes} animeTitle={animeTitle} />;
}

export async function FillerGuideSection({
  malId,
  animeId,
  animeTitle,
}: {
  malId?: number;
  animeId?: string | number;
  animeTitle?: string;
}) {
  if (!malId) return null;
  const guide = await getAnimeEpisodeGuide(malId);
  return <AnimeFillerGuide guide={guide} animeId={animeId} animeTitle={animeTitle} />;
}

export async function ScreenshotsSection({
  malId,
  animeTitle,
}: {
  malId?: number;
  animeTitle: string;
}) {
  if (!malId) return null;
  const screenshots = await getShikimoriScreenshots(malId);
  return <AnimeScreenshots screenshots={screenshots} animeTitle={animeTitle} />;
}

export async function SakugaSection({
  titles,
  animeTitle,
}: {
  titles: Array<string | undefined>;
  animeTitle: string;
}) {
  const clips = await getSakugaClips(titles);
  return <AnimeSakuga clips={clips} animeTitle={animeTitle} />;
}
