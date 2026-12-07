import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { AniListAPI, NewsAPI } from '@/lib/api';
import { translateBatchToPtBr } from '@/lib/anizip';
import { ADSENSE_SLOTS } from '@/lib/adsense';
import HomeV2Client from '@/components/home/HomeV2Client';
import HomeV2CarouselRow from '@/components/home/HomeV2CarouselRow';
import SeasonBanner from '@/components/home/SeasonBanner';
import ContinueWatching from '@/components/anime/ContinueWatching';
import CalendarSection from '@/components/anime/CalendarSection';
import TopRanking from '@/components/anime/TopRanking';
import QuoteOfTheDay from '@/components/home/QuoteOfTheDay';
import EpisodeCard from '@/components/anime/EpisodeCard';
import AdBanner from '@/components/ads/AdBanner';

export const revalidate = 3600;

export const metadata = {
  title: 'Prévia Home v2 | Anime House',
  description: 'Novo visual streaming da página inicial do Anime House.',
};

function RowSkeleton() {
  return (
    <div className="container mx-auto px-4 lg:px-8 space-y-4 animate-pulse">
      <div className="h-6 w-48 bg-slate-800/70 rounded" />
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-[2/3] bg-slate-900/70 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function getCurrentSeasonInfo(): { season: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL'; year: number } {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  if (month <= 3) return { season: 'WINTER', year };
  if (month <= 6) return { season: 'SPRING', year };
  if (month <= 9) return { season: 'SUMMER', year };
  return { season: 'FALL', year };
}

async function HeroSection() {
  const { season, year } = getCurrentSeasonInfo();
  const { media: seasonTop } = await AniListAPI.browse({
    season,
    year,
    status: 'RELEASING',
    sort: 'POPULARITY_DESC',
    perPage: 10,
  }).catch(() => ({ media: [] }));

  const fallback =
    seasonTop.length >= 5
      ? seasonTop
      : await AniListAPI.getTrending(12).catch(() => []);

  const candidates = (seasonTop.length > 0 ? seasonTop : fallback).slice(0, 5);

  const cleanDescriptions = candidates.map((a) =>
    (a.description || '').replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim()
  );

  const translated = await translateBatchToPtBr(cleanDescriptions).catch(() => cleanDescriptions);
  const localized = candidates.map((anime, idx) => ({
    ...anime,
    description: translated[idx] || cleanDescriptions[idx] || anime.description,
  }));

  return <HomeV2Client heroItems={localized} />;
}

async function TrendingRow() {
  const trending = await AniListAPI.getTrending(12).catch(() => []);
  return (
    <HomeV2CarouselRow
      title="Em Alta Agora"
      items={trending}
      href="/lista?sort=TRENDING_DESC"
      priorityFirst
    />
  );
}

async function RecentRow() {
  const { animes } = await AniListAPI.getRecent(1, 15).catch(() => ({ animes: [] }));
  const list = animes.filter((a) => a.status !== 'Finalizado').slice(0, 10);
  if (list.length === 0) return null;

  return (
    <section className="container mx-auto px-4 lg:px-8">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="w-1 h-5 bg-blue-500 rounded-full" />
          <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight">
            Últimos Episódios
          </h2>
        </div>
        <Link
          href="/calendario"
          className="text-[11px] font-bold text-slate-400 hover:text-blue-400 transition-colors inline-flex items-center gap-1"
        >
          Calendário
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
        {list.map((anime) => (
          <EpisodeCard key={anime.id} anime={anime} hideIfCompleted />
        ))}
      </div>
    </section>
  );
}

async function TopRatedRow() {
  const { media } = await AniListAPI.browse({ sort: 'SCORE_DESC', perPage: 12 }).catch(() => ({
    media: [],
  }));
  return (
    <HomeV2CarouselRow
      title="Aclamados pela Crítica"
      items={media}
      href="/lista?sort=SCORE_DESC"
      linkLabel="Ver Top 100"
    />
  );
}

async function MoviesRow() {
  const { media } = await AniListAPI.browse({
    sort: 'POPULARITY_DESC',
    format: 'MOVIE',
    perPage: 12,
  }).catch(() => ({
    media: [],
  }));
  return (
    <HomeV2CarouselRow
      title="Filmes para Maratonar"
      items={media}
      href="/lista?sort=POPULARITY_DESC"
    />
  );
}

async function NewsRow() {
  const { news } = await NewsAPI.getLatestNews(1, 4).catch(() => ({ news: [] }));
  if (!news || news.length === 0) return null;

  return (
    <section className="container mx-auto px-4 lg:px-8">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="w-1 h-5 bg-blue-500 rounded-full" />
          <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight">
            Últimas Notícias
          </h2>
        </div>
        <Link
          href="/noticias"
          className="text-[11px] font-bold text-slate-400 hover:text-blue-400 transition-colors inline-flex items-center gap-1"
        >
          Ver todas
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {news.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col rounded-2xl overflow-hidden bg-slate-900/40 border border-white/5 hover:border-blue-500/35 transition-colors"
          >
            <div className="relative aspect-video bg-slate-950 overflow-hidden">
              <Image
                src={item.image}
                alt={item.title}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                {item.date}
              </span>
              <h3 className="text-sm font-bold text-white line-clamp-2 mt-1 group-hover:text-blue-300 transition-colors">
                {item.title}
              </h3>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export default function HomeV2Page() {
  return (
    <div className="min-h-screen bg-[#05080f] pb-20">
      {/* 1. Hero Full-Bleed */}
      <Suspense
        fallback={
          <div className="w-full min-h-[460px] sm:min-h-[520px] bg-slate-900/60 animate-pulse" />
        }
      >
        <HeroSection />
      </Suspense>

      {/* 2. Temporada Atual + Contagem de Encerramento */}
      <SeasonBanner />

      <div className="space-y-12 pt-8">
        <ContinueWatching />

        <Suspense fallback={<RowSkeleton />}>
          <CalendarSection />
        </Suspense>

        <Suspense fallback={<RowSkeleton />}>
          <TrendingRow />
        </Suspense>

        <Suspense fallback={<RowSkeleton />}>
          <RecentRow />
        </Suspense>

        <div className="container mx-auto px-4 lg:px-8">
          <AdBanner slot={ADSENSE_SLOTS.homeMid} format="horizontal" />
        </div>

        <Suspense fallback={<RowSkeleton />}>
          <TopRatedRow />
        </Suspense>

        <Suspense fallback={<RowSkeleton />}>
          <MoviesRow />
        </Suspense>

        <Suspense fallback={<RowSkeleton />}>
          <TopRanking />
        </Suspense>

        <Suspense fallback={<RowSkeleton />}>
          <NewsRow />
        </Suspense>

        <Suspense fallback={null}>
          <QuoteOfTheDay />
        </Suspense>

        <div className="container mx-auto px-4 lg:px-8">
          <AdBanner slot={ADSENSE_SLOTS.homeBottom} format="auto" />
        </div>
      </div>
    </div>
  );
}
