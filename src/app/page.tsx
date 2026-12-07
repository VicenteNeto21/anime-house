import { Suspense } from 'react';
import RecentSection from '@/components/anime/RecentSection';
import TopRanking from '@/components/anime/TopRanking';
import ContinueWatching from '@/components/anime/ContinueWatching';
import CalendarSection from '@/components/anime/CalendarSection';
import { AniListAPI } from '@/lib/api';
import AnimeCard from '@/components/anime/AnimeCard';
import NewsSection from '@/components/anime/NewsSection';
import AdBanner from '@/components/ads/AdBanner';
import QuoteOfTheDay from '@/components/home/QuoteOfTheDay';
import { ADSENSE_SLOTS } from '@/lib/adsense';

export const revalidate = 3600; // Cache ISR por 1 hora para TTFB ultra-rápido no Edge CDN

function SectionSkeleton() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 animate-pulse">
      <div className="h-6 w-48 bg-slate-800 rounded mb-8" />
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="aspect-[2/3] bg-slate-800 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function TrendingTopSkeleton() {
  return (
    <div className="flex md:grid md:grid-cols-6 gap-3 overflow-x-auto md:overflow-visible hide-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="w-[42vw] max-w-[168px] shrink-0 snap-start md:w-auto md:max-w-none">
          <div className="aspect-[2/3] bg-slate-800/60 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

async function TrendingTopGrid() {
  const trending = (await AniListAPI.getTrending(18))
    .filter((anime) => anime.status !== 'Finalizado')
    .slice(0, 6);

  return (
    <div className="flex md:grid md:grid-cols-6 gap-3 overflow-x-auto md:overflow-visible hide-scrollbar snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0">
      {trending.map((anime, index) => (
        <div
          key={anime.id}
          className="w-[42vw] max-w-[168px] shrink-0 snap-start md:w-auto md:max-w-none"
        >
          <AnimeCard anime={anime} priority={index < 3} />
        </div>
      ))}
    </div>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page } = await searchParams;
  const currentPage = parseInt(page || '1', 10);

  return (
    <div className="flex flex-col min-h-screen pt-4">
      <section className="container mx-auto px-4 lg:px-8 mb-6 md:mb-8">
        <div className="flex items-center justify-between mb-3 md:hidden">
          <div className="flex items-center gap-2">
            <span className="w-1 h-4 bg-blue-500 rounded-full" />
            <h2 className="text-sm font-black uppercase tracking-tight text-white">
              Em Alta Agora
            </h2>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Deslize →
          </span>
        </div>
        <Suspense fallback={<TrendingTopSkeleton />}>
          <TrendingTopGrid />
        </Suspense>
      </section>

      <Suspense fallback={<SectionSkeleton />}>
        <CalendarSection />
      </Suspense>

      <div className="space-y-4 pb-20">
        <ContinueWatching />

        <Suspense fallback={<SectionSkeleton />}>
          <RecentSection page={currentPage} />
        </Suspense>

        <div className="container mx-auto px-4 lg:px-8">
          <AdBanner slot={ADSENSE_SLOTS.homeMid} format="horizontal" />
        </div>

        <Suspense fallback={<SectionSkeleton />}>
          <NewsSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton />}>
          <TopRanking />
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
