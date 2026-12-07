import { Suspense } from 'react';
import { Metadata } from 'next';
import type { BreadcrumbList, Movie, TVSeries, WithContext } from 'schema-dts';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AniListAPI } from '@/lib/api';
import { ADSENSE_SLOTS } from '@/lib/adsense';
import AnimeCard from '@/components/anime/AnimeCard';
import TrailerButton from '@/components/anime/TrailerButton';
import FavoriteButton from '@/components/anime/FavoriteButton';
import AddToList from '@/components/anime/AddToList';
import EpisodeList from '@/components/anime/EpisodeList';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import AdBanner from '@/components/ads/AdBanner';
import AnimeScoreChart from '@/components/anime/AnimeScoreChart';
import AnimeRelationsTree from '@/components/anime/AnimeRelationsTree';
import AnimeAdaptationCard from '@/components/anime/AnimeAdaptationCard';
import CommentsSection from '@/components/comments/CommentsSection';
import {
  AdaptationSection,
  EpisodesSection,
  ExtraSectionSkeleton,
  FillerGuideSection,
  MultiSourceSection,
  SakugaSection,
  ScreenshotsSection,
  ThemesSection,
} from '@/components/anime/AnimeExtraSections';
import { Star, Play, Flame, Heart, Tv, Globe, ExternalLink } from 'lucide-react';

export const revalidate = 86400; // Cache ISR por 24 horas

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXTAUTH_URL ||
  'https://animehousemdo.vercel.app';

interface PlatformBrand {
  name: string;
  url: string;
  domain: string;
  color: string;
  logo: string;
}

const OFFICIAL_PLATFORMS: PlatformBrand[] = [
  {
    name: 'Crunchyroll',
    url: 'https://crunchyroll.com',
    domain: 'crunchyroll.com',
    color: '#F47521',
    logo: '/logos/crunchyroll.svg',
  },
  {
    name: 'Netflix',
    url: 'https://netflix.com',
    domain: 'netflix.com',
    color: '#E50914',
    logo: '/logos/netflix.svg',
  },
  {
    name: 'Disney+',
    url: 'https://disneyplus.com',
    domain: 'disneyplus.com',
    color: '#113CCF',
    logo: '/logos/disney-plus.svg',
  },
  {
    name: 'Prime Video',
    url: 'https://primevideo.com',
    domain: 'primevideo.com',
    color: '#00A8E1',
    logo: '/logos/amazon-prime-video.svg',
  },
];

const EXTRA_PLATFORM_BRANDS: PlatformBrand[] = [
  {
    name: 'YouTube',
    url: 'https://youtube.com',
    domain: 'youtube.com',
    color: '#FF0000',
    logo: '/logos/youtube.svg',
  },
  {
    name: 'Bilibili',
    url: 'https://bilibili.tv',
    domain: 'bilibili',
    color: '#00A1D6',
    logo: '/logos/bilibili.svg',
  },
  {
    name: 'Hulu',
    url: 'https://hulu.com',
    domain: 'hulu.com',
    color: '#1CE783',
    logo: '/logos/hulu.svg',
  },
  {
    name: 'HBO Max',
    url: 'https://max.com',
    domain: 'max.com',
    color: '#991EEB',
    logo: '/logos/hbomax.svg',
  },
  {
    name: 'Apple TV+',
    url: 'https://tv.apple.com',
    domain: 'tv.apple.com',
    color: '#FFFFFF',
    logo: '/logos/appletv.svg',
  },
];

function findPlatformBrand(url: string, site: string): PlatformBrand | undefined {
  const haystack = `${url} ${site}`.toLowerCase();
  return [...OFFICIAL_PLATFORMS, ...EXTRA_PLATFORM_BRANDS].find(
    (p) => haystack.includes(p.domain) || haystack.includes(p.name.toLowerCase())
  );
}

const RELATION_LABELS: Record<string, string> = {
  SEQUEL: 'Sequência',
  PREQUEL: 'Prequela',
  SIDE_STORY: 'Paralelo',
  SPIN_OFF: 'Spin-off',
  ALTERNATIVE: 'Alternativo',
  PARENT: 'Principal',
  SUMMARY: 'Resumo',
};

function cleanDescription(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const anime = await AniListAPI.getDetails(id);

  if (!anime) return { title: 'Anime não encontrado | Anime House' };

  const cleanDesc = cleanDescription(anime.description);

  return {
    title: `${anime.title} - Episódios e Informações | Anime House`,
    description: cleanDesc
      ? `Tudo sobre ${anime.title}. ${cleanDesc.slice(0, 150)}...`
      : `Confira sinopse, guia de episódios, elenco e detalhes de ${anime.title} no Anime House.`,
    alternates: {
      canonical: `${SITE_URL}/anime/${anime.id}`,
    },
    openGraph: {
      title: anime.title,
      description: cleanDesc.slice(0, 160),
      url: `${SITE_URL}/anime/${anime.id}`,
      type: 'video.tv_show',
    },
    twitter: {
      card: 'summary_large_image',
      title: anime.title,
      description: cleanDesc.slice(0, 160),
    },
  };
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
      <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
      {children}
    </h2>
  );
}

export default async function AnimeDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const anime = await AniListAPI.getDetails(id);

  if (!anime) {
    notFound();
  }

  const synopsis = cleanDescription(anime.description);
  const watchHref = `/player/${anime.id}-${AniListAPI.slugify(anime.title)}/1`;
  const isMovie = anime.format?.toLowerCase().includes('filme') || anime.format === 'MOVIE';

  const jsonLd: WithContext<TVSeries | Movie> = isMovie
    ? {
        '@context': 'https://schema.org',
        '@type': 'Movie',
        name: anime.title,
        url: `${SITE_URL}/anime/${id}`,
        inLanguage: 'ja',
        image: anime.poster,
        description: synopsis,
        genre: anime.genres,
        author: anime.studios?.map((s) => ({ '@type': 'Organization', name: s })),
        aggregateRating:
          anime.rating !== 'N/A'
            ? {
                '@type': 'AggregateRating',
                ratingValue: anime.rating,
                bestRating: '10',
                worstRating: '1',
                ratingCount: anime.popularity || 100,
              }
            : undefined,
        actor: anime.characters?.slice(0, 5).map((c) => ({
          '@type': 'PerformanceRole',
          actor: { '@type': 'Person', name: c.voiceActor?.name || 'Dublador' },
          characterName: c.name,
        })),
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'TVSeries',
        name: anime.title,
        url: `${SITE_URL}/anime/${id}`,
        inLanguage: 'ja',
        image: anime.poster,
        description: synopsis,
        genre: anime.genres,
        numberOfEpisodes:
          Number.isFinite(Number(anime.episodes)) && Number(anime.episodes) > 0
            ? Number(anime.episodes)
            : undefined,
        author: anime.studios?.map((s) => ({ '@type': 'Organization', name: s })),
        aggregateRating:
          anime.rating !== 'N/A'
            ? {
                '@type': 'AggregateRating',
                ratingValue: anime.rating,
                bestRating: '10',
                worstRating: '1',
                ratingCount: anime.popularity || 100,
              }
            : undefined,
        actor: anime.characters?.slice(0, 5).map((c) => ({
          '@type': 'PerformanceRole',
          actor: { '@type': 'Person', name: c.voiceActor?.name || 'Dublador' },
          characterName: c.name,
        })),
      };

  const breadcrumbJsonLd: WithContext<BreadcrumbList> = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Animes', item: `${SITE_URL}/lista` },
      { '@type': 'ListItem', position: 3, name: anime.title, item: `${SITE_URL}/anime/${anime.id}` },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Hero Banner */}
      <div className="relative w-full min-h-[54vh] md:h-[60vh] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={anime.banner || anime.poster}
            alt={anime.title}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-30 blur-[1px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/20" />
        </div>

        <div className="relative z-10 w-full container mx-auto px-4 lg:px-8 pt-24 pb-8 md:pb-12 flex flex-col md:flex-row gap-6 md:gap-8 items-center md:items-end text-center md:text-left">
          {/* Poster Card */}
          <div className="relative w-36 h-52 md:w-60 md:h-[360px] flex-shrink-0 rounded-2xl overflow-hidden border-2 md:border-4 border-slate-950 shadow-2xl z-20">
            <Image
              src={anime.poster}
              alt={anime.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 768px) 144px, 240px"
            />
          </div>

          {/* Hero Info */}
          <div className="flex-grow z-10 min-w-0">
            <Breadcrumbs items={[{ label: 'Animes', href: '/lista' }, { label: anime.title }]} />

            <div className="flex flex-col gap-2 mb-4 items-center md:items-start">
              {(anime.titleNative || anime.titleRomaji) && (
                <span className="text-[10px] md:text-xs font-black text-blue-500 uppercase tracking-[0.3em]">
                  {anime.titleNative || anime.titleRomaji}
                </span>
              )}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                {anime.format && (
                  <span className="px-2.5 py-1 bg-blue-600 text-[10px] font-black rounded-lg uppercase tracking-widest text-white">
                    {anime.format}
                  </span>
                )}
                {anime.year && (
                  <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-[10px] font-black rounded-lg uppercase tracking-widest text-slate-300 border border-white/10">
                    {anime.year}
                  </span>
                )}
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-yellow-500/10 text-yellow-500 rounded-lg border border-yellow-500/20 backdrop-blur-md">
                  <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                  <span className="text-[11px] font-black">{anime.rating}</span>
                </div>
                {anime.status && (
                  <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black rounded-lg uppercase tracking-widest border border-emerald-500/20">
                    {anime.status}
                  </span>
                )}
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tighter mb-6 leading-tight max-w-4xl">
              {anime.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <Link
                href={watchHref}
                className="flex-grow sm:flex-grow-0 h-13 flex items-center justify-center gap-2.5 px-8 bg-blue-600 hover:bg-blue-500 rounded-2xl text-white font-black uppercase text-xs tracking-widest transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                {isMovie ? 'Assistir Agora' : 'Assistir Episódio 1'}
              </Link>

              {anime.trailer?.site === 'youtube' && (
                <TrailerButton trailerId={anime.trailer.id} title={anime.title} />
              )}

              <FavoriteButton
                animeId={Number(anime.id)}
                initialIsFavourite={anime.isFavourite}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="container mx-auto px-4 lg:px-8 py-10 md:py-12">
        <div className="grid lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Sidebar */}
          <aside className="order-2 lg:order-1 space-y-8">
            <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-6 md:p-8 lg:sticky lg:top-24 z-20">
              <div className="mb-8 pb-8 border-b border-white/5">
                <AddToList
                  animeId={Number(anime.id)}
                  totalEpisodes={Number(anime.episodesReleased) || Number(anime.episodes)}
                />
              </div>

              <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 border-b border-white/5 pb-4">
                Informações
              </h3>

              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 pb-5 border-b border-white/5">
                  <div className="bg-slate-800/40 rounded-2xl p-3 border border-white/5">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">
                      Popularidade
                    </span>
                    <div className="flex items-center gap-2">
                      <Flame className="w-3.5 h-3.5 text-orange-500" />
                      <p className="text-xs font-black text-white tabular-nums">
                        {anime.popularity?.toLocaleString() || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="bg-slate-800/40 rounded-2xl p-3 border border-white/5">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest block mb-1">
                      Favoritos
                    </span>
                    <div className="flex items-center gap-2">
                      <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
                      <p className="text-xs font-black text-white tabular-nums">
                        {anime.favorites?.toLocaleString() || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-1.5">
                    Estúdio
                  </span>
                  <p className="text-xs font-black text-blue-400">
                    {anime.studios && anime.studios.length > 0 ? anime.studios.join(', ') : 'N/A'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-1.5">
                      Temporada
                    </span>
                    <p className="text-xs font-bold text-slate-300 uppercase">
                      {anime.season} {anime.year}
                    </p>
                  </div>
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-1.5">
                      Episódios
                    </span>
                    <p className="text-xs font-bold text-slate-300 tabular-nums">
                      {anime.episodes || '??'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-1.5">
                      Fonte Original
                    </span>
                    <p className="text-xs font-bold text-slate-300 uppercase">{anime.source}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-1.5">
                      Duração
                    </span>
                    <p className="text-xs font-bold text-slate-300 uppercase">{anime.duration}</p>
                  </div>
                </div>

                {anime.genres && anime.genres.length > 0 && (
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-2">
                      Gêneros
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {anime.genres.map((g) => (
                        <Link
                          key={g}
                          href={`/lista?genre=${encodeURIComponent(g)}`}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-blue-600 rounded-lg text-[10px] font-bold text-slate-300 hover:text-white transition-colors uppercase tracking-wider"
                        >
                          {g}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {anime.tags && anime.tags.length > 0 && (
                  <div>
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-2">
                      Temas e Tags
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {anime.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-1 border border-white/5 text-slate-400 text-[9px] font-semibold uppercase rounded-md"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="order-1 lg:order-2 lg:col-span-3 space-y-14 min-w-0">
            {/* 1. Plataformas Oficiais (Primeiro) */}
            <section
              id="official-streams"
              className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8"
            >
              <h2 className="text-xl font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
                <Tv className="w-5 h-5 text-blue-500" />
                Assista Oficialmente
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {anime.externalLinks &&
                  anime.externalLinks
                    .filter(
                      (link) =>
                        link.type === 'STREAMING' || link.site.toLowerCase().includes('site')
                    )
                    .slice(0, 8)
                    .map((link) => {
                      const brand = findPlatformBrand(link.url, link.site);
                      const iconColor =
                        brand?.color ||
                        (link.color ? `#${link.color.replace('#', '')}` : '#3b82f6');
                      return (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-800/40 border border-white/10 rounded-xl hover:border-blue-500/40 hover:bg-slate-800/80 transition-colors group"
                          title={`Ver ${link.site}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {brand ? (
                              <div
                                className="w-8 h-8 flex-shrink-0 rounded-lg p-1.5 flex items-center justify-center"
                                style={{
                                  backgroundColor: `${brand.color}22`,
                                  border: `1px solid ${brand.color}44`,
                                }}
                              >
                                <Image
                                  src={brand.logo}
                                  alt={brand.name}
                                  width={20}
                                  height={20}
                                  unoptimized
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            ) : link.icon ? (
                              <div
                                className="w-8 h-8 flex-shrink-0 rounded-lg p-1.5 flex items-center justify-center"
                                style={{
                                  backgroundColor: `${iconColor}22`,
                                  border: `1px solid ${iconColor}44`,
                                }}
                              >
                                <Image
                                  src={link.icon}
                                  alt={link.site}
                                  width={20}
                                  height={20}
                                  unoptimized
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            ) : (
                              <div
                                className="w-8 h-8 flex-shrink-0 rounded-lg flex items-center justify-center"
                                style={{
                                  backgroundColor: `${iconColor}22`,
                                  border: `1px solid ${iconColor}44`,
                                }}
                              >
                                <Globe className="w-4 h-4" style={{ color: iconColor }} />
                              </div>
                            )}
                            <span className="text-xs font-bold text-slate-200 group-hover:text-white uppercase truncate">
                              {link.site}
                            </span>
                          </div>
                          <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-blue-400 shrink-0 transition-colors" />
                        </a>
                      );
                    })}

                {OFFICIAL_PLATFORMS.map((platform) => {
                  if (anime.externalLinks?.some((l) => l.url.includes(platform.domain))) return null;
                  const directLink =
                    anime.streamingEpisodes?.find((ep) => ep.url.includes(platform.domain))?.url ||
                    platform.url;
                  return (
                    <a
                      key={platform.name}
                      href={directLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-800/40 border border-white/10 rounded-xl hover:border-white/20 hover:bg-slate-800/80 transition-colors group"
                      title={`Assistir na ${platform.name}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-8 h-8 flex-shrink-0 rounded-lg p-1.5 flex items-center justify-center"
                          style={{
                            backgroundColor: `${platform.color}22`,
                            border: `1px solid ${platform.color}44`,
                          }}
                        >
                          <Image
                            src={platform.logo}
                            alt={platform.name}
                            width={20}
                            height={20}
                            unoptimized
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-300 group-hover:text-white uppercase truncate">
                          {platform.name}
                        </span>
                      </div>
                      <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-white shrink-0 transition-colors" />
                    </a>
                  );
                })}
              </div>
              <p className="mt-5 text-xs text-slate-400 font-medium border-t border-white/5 pt-4">
                Apoie a indústria oficial assistindo em plataformas licenciadas.
              </p>
            </section>

            {/* 2. Sinopse */}
            {synopsis && (
              <section id="synopsis">
                <div className="mb-5">
                  <SectionHeading>Sinopse</SectionHeading>
                </div>
                <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8">
                  <p className="text-slate-300 text-sm md:text-base leading-relaxed whitespace-pre-line">
                    {synopsis}
                  </p>
                </div>
              </section>
            )}

            {/* 3. Episódios */}
            <section id="episodes">
              <div className="flex items-center justify-between mb-6">
                <SectionHeading>Episódios</SectionHeading>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-lg">
                  {anime.episodesReleased || 0}{' '}
                  {anime.episodesReleased === 1 ? 'Episódio' : 'Episódios'}
                </span>
              </div>
              <Suspense
                fallback={
                  <EpisodeList
                    animeId={Number(anime.id)}
                    animeTitle={anime.title}
                    totalEpisodes={Number(anime.episodesReleased) || 1}
                    animePoster={anime.poster}
                    streamingEpisodes={anime.streamingEpisodes}
                  />
                }
              >
                <EpisodesSection
                  animeId={Number(anime.id)}
                  animeTitle={anime.title}
                  totalEpisodes={Number(anime.episodesReleased) || 1}
                  animePoster={anime.poster}
                  streamingEpisodes={anime.streamingEpisodes}
                />
              </Suspense>
            </section>

            {/* 4. Continuidade e Temporadas */}
            {anime.relations && anime.relations.length > 0 && (
              <section id="seasons">
                <div className="mb-6">
                  <SectionHeading>Continuidade e Temporadas</SectionHeading>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                  {anime.relations.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/anime/${rel.id}`}
                      className="group relative flex flex-col gap-2.5"
                    >
                      <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-white/5 group-hover:border-blue-500/50 transition-colors bg-slate-900">
                        <Image
                          src={rel.poster}
                          alt={rel.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 768px) 50vw, 200px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                        <div className="absolute top-2 left-2 px-2 py-0.5 bg-blue-600 rounded-md text-[9px] font-black uppercase tracking-wider text-white z-10">
                          {RELATION_LABELS[rel.relationType] || rel.relationType}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-white text-xs font-bold line-clamp-1 group-hover:text-blue-400 transition-colors">
                          {rel.title}
                        </h4>
                        <p className="text-slate-500 text-[10px] font-semibold uppercase mt-0.5">
                          {rel.format} • {rel.year}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 4.5 Árvore de Relações / Franquia */}
            <AnimeRelationsTree
              relations={anime.relations}
              currentAnime={{
                id: anime.id,
                title: anime.title,
                format: anime.format,
                year: anime.year,
              }}
            />

            {/* 5. Personagens e Elenco */}
            {anime.characters && anime.characters.length > 0 && (
              <section id="characters">
                <div className="mb-6">
                  <SectionHeading>Personagens e Elenco</SectionHeading>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {anime.characters.map((char, idx) => (
                    <div
                      key={`${char.name}-${idx}`}
                      className="bg-slate-900/40 border border-white/5 rounded-2xl p-3.5 flex items-center justify-between gap-3 group hover:border-blue-500/30 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="relative w-12 h-12 shrink-0 rounded-xl overflow-hidden border border-white/10 bg-slate-800">
                          <Image
                            src={char.image}
                            alt={char.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-black text-white truncate">{char.name}</h4>
                          <span className="text-[9px] font-black uppercase text-blue-500 tracking-wider">
                            {char.role === 'MAIN' ? 'Protagonista' : 'Suporte'}
                          </span>
                        </div>
                      </div>

                      {char.voiceActor && (
                        <div className="flex items-center gap-2.5 text-right min-w-0 max-w-[45%]">
                          <div className="min-w-0">
                            <h4 className="text-[11px] font-bold text-slate-300 truncate">
                              {char.voiceActor.name}
                            </h4>
                            <span className="text-[9px] font-medium text-slate-500 uppercase">
                              Dublador JP
                            </span>
                          </div>
                          <div className="relative w-10 h-10 shrink-0 rounded-lg overflow-hidden border border-white/10 bg-slate-800">
                            <Image
                              src={char.voiceActor.image}
                              alt={char.voiceActor.name}
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 6. Produção e Staff */}
            {anime.staff && anime.staff.length > 0 && (
              <section id="staff">
                <div className="mb-6">
                  <SectionHeading>Produção e Staff</SectionHeading>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {anime.staff.map((s, idx) => (
                    <div
                      key={`${s.name}-${idx}`}
                      className="bg-slate-900/40 border border-white/5 rounded-2xl p-3.5 flex items-center gap-3.5 hover:border-blue-500/30 transition-colors"
                    >
                      <div className="relative w-12 h-12 shrink-0 rounded-xl overflow-hidden border border-white/10 bg-slate-800">
                        <Image
                          src={s.image}
                          alt={s.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-black text-white truncate">{s.name}</h4>
                        <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider block truncate">
                          {s.role}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <AdBanner slot={ADSENSE_SLOTS.animeDetail} format="auto" />

            {/* 7. Dados e Estatísticas (com streaming via Suspense para não travar o carregamento inicial) */}
            <Suspense fallback={<ExtraSectionSkeleton title="Dados Multi-Fonte" />}>
              <MultiSourceSection anime={anime} />
            </Suspense>

            <AnimeScoreChart stats={anime.stats} />

            <Suspense fallback={<ExtraSectionSkeleton title="Temas Musicais" />}>
              <ThemesSection malId={anime.malId} animeTitle={anime.title} />
            </Suspense>

            <Suspense fallback={<AnimeAdaptationCard adaptations={anime.adaptations} source={anime.source} />}>
              <AdaptationSection adaptations={anime.adaptations} source={anime.source} />
            </Suspense>

            <Suspense fallback={<ExtraSectionSkeleton title="Guia Canon e Fillers" />}>
              <FillerGuideSection
                malId={anime.malId}
                animeId={anime.id}
                animeTitle={anime.title}
              />
            </Suspense>

            <Suspense fallback={<ExtraSectionSkeleton title="Galeria de Cenas" />}>
              <ScreenshotsSection malId={anime.malId} animeTitle={anime.title} />
            </Suspense>

            <Suspense fallback={<ExtraSectionSkeleton title="Destaques de Animação" />}>
              <SakugaSection
                titles={[anime.titleRomaji, anime.titleEnglish, anime.title]}
                animeTitle={anime.title}
              />
            </Suspense>

            {/* Comentários via Giscus */}
            <CommentsSection term={`anime-${anime.id}`} title="Comentários do Anime" />

            {/* 8. Recomendações (reutiliza AnimeCard padrão) */}
            {anime.recommendations && anime.recommendations.length > 0 && (
              <section id="recommendations">
                <div className="mb-6">
                  <SectionHeading>Você também pode gostar</SectionHeading>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
                  {anime.recommendations.slice(0, 10).map((rec) => (
                    <AnimeCard key={rec.id} anime={rec} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
