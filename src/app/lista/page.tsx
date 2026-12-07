import type { Metadata } from 'next';
import { AniListAPI } from '@/lib/api';
import AnimeCard from '@/components/anime/AnimeCard';
import ListFilters from '@/components/anime/ListFilters';
import Link from 'next/link';
import Image from 'next/image';
import { Star, Play, Film, Trophy, Sparkles, SearchX } from 'lucide-react';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Pagination from '@/components/ui/Pagination';

const SEASON_PT: Record<string, string> = {
  WINTER: 'Inverno',
  SPRING: 'Primavera',
  SUMMER: 'Verão',
  FALL: 'Outono',
};

function getPageIdentity({
  genre,
  sort,
  effectiveYear,
  effectiveSeason,
  search,
  total,
}: {
  genre?: string;
  sort: string;
  effectiveYear?: number;
  effectiveSeason?: string;
  search?: string;
  total?: number;
}) {
  if (search) {
    return {
      title: `Busca: "${search}"`,
      subtitle:
        typeof total === 'number' && total > 0 && total < 5000
          ? `${total.toLocaleString('pt-BR')} título(s) encontrados para a sua pesquisa.`
          : 'Resultados da sua pesquisa no catálogo do Anime House.',
    };
  }

  if (effectiveSeason && effectiveYear && !genre) {
    const seasonLabel = SEASON_PT[effectiveSeason.toUpperCase()] || effectiveSeason;
    return {
      title: `Temporada • ${seasonLabel} ${effectiveYear}`,
      subtitle: `Acompanhe os lançamentos e destaques da temporada de ${seasonLabel.toLowerCase()} de ${effectiveYear}.`,
    };
  }

  if (sort === 'SCORE_DESC' && !genre && !effectiveSeason) {
    return {
      title: 'Top 100 • Melhores Avaliados',
      subtitle: 'Ranking dos animes mais bem avaliados pela comunidade na AniList.',
    };
  }

  if (genre) {
    const genreLabel = AniListAPI.maps.genres[genre] || genre;
    return {
      title: `Animes de ${genreLabel}`,
      subtitle:
        typeof total === 'number' && total > 0 && total < 5000
          ? `${total.toLocaleString('pt-BR')} títulos disponíveis no gênero ${genreLabel}.`
          : `Explore os principais animes do gênero ${genreLabel}.`,
    };
  }

  return {
    title: 'Lista de Animes',
    subtitle:
      typeof total === 'number' && total > 0 && total < 5000
        ? `${total.toLocaleString('pt-BR')} títulos encontrados com os filtros atuais.`
        : 'Explore o catálogo com filtros por gênero, temporada, ano e avaliação.',
  };
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{
    genre?: string;
    sort?: string;
    year?: string;
    season?: string;
    search?: string;
  }>;
}): Promise<Metadata> {
  const { genre, sort = 'TRENDING_DESC', year, season, search } = await searchParams;
  const effectiveYear = year
    ? parseInt(year, 10)
    : season && /^\d{4}$/.test(season)
      ? parseInt(season, 10)
      : undefined;
  const effectiveSeason = season && !/^\d{4}$/.test(season) ? season : undefined;
  const identity = getPageIdentity({
    genre,
    sort,
    effectiveYear,
    effectiveSeason,
    search,
  });

  return {
    title: `${identity.title} | Anime House`,
    description: identity.subtitle,
  };
}

export default async function ListPage({
  searchParams,
}: {
  searchParams: Promise<{ 
    genre?: string; 
    sort?: string; 
    page?: string; 
    year?: string; 
    season?: string;
    view?: string;
    search?: string;
    status?: string;
  }>;
}) {
  const { 
    genre, 
    sort = 'TRENDING_DESC', 
    page: pageStr = '1', 
    year, 
    season,
    view = 'grid',
    search,
    status
  } = await searchParams;
  const page = parseInt(pageStr);
  
  // Fallback: Se o season vier com formato de ano (ex: 2024) e o year estiver vazio, usamos como year
  const effectiveYear = year ? parseInt(year) : (season && /^\d{4}$/.test(season) ? parseInt(season) : undefined);
  const effectiveSeason = (season && !/^\d{4}$/.test(season)) ? season : undefined;

  const { media, pageInfo } = await AniListAPI.browse({
    genre,
    sort,
    page,
    year: effectiveYear,
    season: effectiveSeason as any,
    search,
    status: status as any,
    perPage: view === 'list' ? 20 : 30, 
  });

  const genres = await AniListAPI.getGenres();
  const identity = getPageIdentity({
    genre,
    sort,
    effectiveYear,
    effectiveSeason,
    search,
    total: pageInfo?.total,
  });

  const paginationBaseUrl = `/lista?${search ? `search=${search}&` : ''}${genre ? `genre=${genre}&` : ''}${year ? `year=${year}&` : ''}${season ? `season=${season}&` : ''}${status ? `status=${status}&` : ''}sort=${sort}&view=${view}`;

  const isTop100 = sort === 'SCORE_DESC' && !genre && !effectiveSeason && !search;
  const isSeasonPage = Boolean(effectiveSeason && effectiveYear && !genre && !search);
  const heroBackdrop = media[0]?.banner || media[0]?.poster;

  return (
    <main className="container mx-auto px-4 lg:px-8 pt-24 pb-20">
      <div className="mb-5">
        <Breadcrumbs items={[{ label: identity.title }]} />
      </div>

      {/* Hero Editorial */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b1326] via-slate-900/95 to-[#060913] p-6 sm:p-8 mb-6">
        {heroBackdrop && (
          <Image
            src={heroBackdrop}
            alt=""
            fill
            unoptimized
            aria-hidden="true"
            className="object-cover opacity-15 blur-2xl scale-110 pointer-events-none"
          />
        )}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-widest mb-3">
              {isTop100 ? (
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
              ) : isSeasonPage ? (
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <Film className="w-3.5 h-3.5" />
              )}
              <span>
                {isTop100
                  ? 'Ranking Oficial'
                  : isSeasonPage
                    ? 'Guia da Temporada'
                    : 'Catálogo Completo'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
              {identity.title}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm font-medium mt-1.5 leading-relaxed">
              {identity.subtitle}
            </p>
          </div>

          {media[0] && (
            <Link
              href={`/anime/${media[0].id}`}
              className="group flex items-center gap-3.5 p-3 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 hover:border-blue-500/40 transition-all lg:w-80 shrink-0"
            >
              <div className="relative w-12 h-16 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-white/10">
                <Image
                  src={media[0].poster}
                  alt={media[0].title}
                  fill
                  sizes="48px"
                  className="object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-blue-400">
                  {isTop100 ? `#${(page - 1) * (view === 'list' ? 20 : 30) + 1} no Ranking` : 'Em Destaque'}
                </span>
                <p className="text-xs sm:text-sm font-black text-white truncate mt-0.5 group-hover:text-blue-300">
                  {media[0].title}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {media[0].format} • {media[0].rating}%
                </p>
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* Painel de Filtros */}
      <div className="bg-slate-900/45 border border-white/10 rounded-3xl p-4 sm:p-5 mb-8">
        <ListFilters genres={genres} />
      </div>

      {/* Anime Grid/List */}
      {media.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-slate-900/40 border border-white/5 space-y-4">
          <SearchX className="w-10 h-10 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-300 font-semibold">
            Nenhum anime encontrado com os filtros selecionados.
          </p>
          <Link
            href="/lista"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors"
          >
            Ver todos os animes
          </Link>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {media.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {media.map((anime, idx) => (
            <Link
              key={anime.id}
              href={`/anime/${anime.id}`}
              className="flex items-center gap-6 p-4 bg-slate-900/40 border border-white/5 rounded-2xl hover:bg-slate-900/80 hover:border-blue-500/30 transition-all group relative overflow-hidden"
            >
              {isTop100 && (
                <span className="hidden sm:flex w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 text-blue-300 text-xs font-black items-center justify-center shrink-0">
                  #{(page - 1) * 20 + idx + 1}
                </span>
              )}
              <div className="relative w-24 h-36 md:w-28 md:h-40 flex-shrink-0 rounded-xl overflow-hidden border border-white/10">
                <Image 
                  src={anime.poster} 
                  alt={anime.title} 
                  fill 
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 15vw"
                />
              </div>
              
              <div className="flex-grow min-w-0 pr-12 md:pr-16">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <span className="px-2 py-0.5 bg-blue-600 text-[9px] font-black rounded uppercase text-white">
                    {anime.format}
                  </span>
                  <div className="flex items-center gap-1 text-yellow-500 text-[10px] font-black">
                    <Star className="w-3 h-3 fill-current" />
                    <span>{anime.rating}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{anime.year} • {anime.status}</span>
                </div>
                <h3 className="text-lg md:text-xl font-black text-white group-hover:text-blue-500 transition-colors uppercase tracking-tight truncate mb-2">
                  {anime.title}
                </h3>
                <p className="text-slate-400 text-[13px] line-clamp-3 leading-relaxed font-medium">
                  {anime.description?.replace(/<[^>]*>?/gm, '')}
                </p>
                <div className="flex flex-wrap gap-3 mt-4">
                  {anime.genres?.slice(0, 4).map(g => (
                    <span key={g} className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                      #{AniListAPI.maps.genres[g] || g}
                    </span>
                  ))}
                </div>
              </div>

              {/* Play Button - Fixed Circle */}
              <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center group-hover:bg-blue-600 group-hover:border-blue-500 group-hover:scale-110 transition-all shadow-xl group-hover:shadow-blue-600/20">
                  <Play className="w-4 h-4 text-white fill-current ml-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}


      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={pageInfo?.lastPage}
        hasNextPage={pageInfo?.hasNextPage}
        baseUrl={paginationBaseUrl}
        className="mt-16"
      />
    </main>
  );
}
