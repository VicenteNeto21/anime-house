import Image from 'next/image';
import { NewsAPI } from '@/lib/api';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import AdBanner from '@/components/ads/AdBanner';
import Pagination from '@/components/ui/Pagination';
import { ADSENSE_SLOTS } from '@/lib/adsense';
import { ChevronRight, Newspaper, ExternalLink, Calendar } from 'lucide-react';

export const revalidate = 1800;

export const metadata = {
  title: 'Portal de Notícias | Anime House',
  description:
    'Fique por dentro das últimas novidades, lançamentos e curiosidades do mundo dos animes.',
};

export default async function NoticiasPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, parseInt(page || '1', 10) || 1);
  const limit = 12;
  const fetchLimit = currentPage === 1 ? 13 : limit;

  const { news, totalResults } = await NewsAPI.getLatestNews(currentPage, fetchLimit);
  const totalPages = Math.min(Math.max(1, Math.ceil(totalResults / limit)), 20);

  const featured = currentPage === 1 ? news[0] : null;
  const restNews = featured ? news.slice(1) : news;

  return (
    <main className="min-h-screen bg-[#05080f] pt-24 pb-20">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mb-5">
          <Breadcrumbs items={[{ label: 'Notícias' }]} />
        </div>

        {/* Hero Editorial */}
        <header className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b1326] via-slate-900/95 to-[#060913] p-6 sm:p-8 mb-8">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-widest mb-3">
                <Newspaper className="w-3.5 h-3.5" />
                <span>Curadoria Mundo dos Otakus</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white uppercase tracking-tight mb-3">
                Portal de <span className="text-blue-400">Notícias</span>
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed">
                Acompanhe as principais manchetes, trailers, anúncios de novas temporadas e curiosidades da comunidade otaku.
              </p>
            </div>

            {totalPages > 1 && (
              <div className="px-4 py-3 rounded-2xl bg-black/35 border border-white/10 text-right self-start lg:self-center shrink-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Página Atual
                </p>
                <p className="text-lg font-black text-white">
                  {currentPage} <span className="text-slate-500 text-sm">/ {totalPages}</span>
                </p>
              </div>
            )}
          </div>
        </header>

        {/* Grid de Notícias */}
        {news.length > 0 ? (
          <>
            {/* Destaque Principal na Página 1 */}
            {featured && (
              <a
                href={featured.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-slate-900/60 border border-white/10 hover:border-blue-500/40 transition-all mb-8"
              >
                <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[320px] lg:col-span-7 overflow-hidden bg-slate-950">
                  <Image
                    src={featured.image}
                    alt={featured.title}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-blue-600 text-[10px] font-black uppercase tracking-widest text-white shadow-lg">
                      Destaque • {featured.category}
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-8 lg:col-span-5 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-3 text-[11px] font-bold text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-blue-400" />
                        {featured.date}
                      </span>
                      <span className="w-1 h-1 bg-slate-700 rounded-full" />
                      <span>Mundo dos Otakus</span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black text-white leading-tight mb-3 group-hover:text-blue-400 transition-colors">
                      {featured.title}
                    </h2>

                    <p className="text-sm text-slate-300/90 leading-relaxed line-clamp-4">
                      {featured.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-400 group-hover:text-white transition-colors">
                      Ler matéria completa
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                    <div className="w-9 h-9 rounded-full bg-blue-600/15 flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </a>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restNews.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col bg-slate-900/45 border border-white/10 rounded-3xl overflow-hidden hover:border-blue-500/40 transition-all"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-slate-950">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-slate-950/85 backdrop-blur-sm border border-white/10 rounded-lg text-[9px] font-black uppercase tracking-widest text-blue-300">
                      {item.category}
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-2.5 mb-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span>{item.date}</span>
                      <span className="w-1 h-1 bg-slate-700 rounded-full" />
                      <span>Mundo dos Otakus</span>
                    </div>

                    <h2 className="text-base sm:text-lg font-black text-white leading-snug mb-3 group-hover:text-blue-400 transition-colors line-clamp-2">
                      {item.title}
                    </h2>

                    <p className="text-xs sm:text-sm text-slate-400 font-medium mb-5 line-clamp-3 leading-relaxed">
                      {item.excerpt}
                    </p>

                    <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest group-hover:text-white transition-colors">
                        Ler matéria completa
                      </span>
                      <div className="w-8 h-8 rounded-full bg-blue-600/10 flex items-center justify-center text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* Paginação */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              hasNextPage={currentPage < totalPages}
              baseUrl="/noticias"
              className="mt-14"
            />
          </>
        ) : (
          <div className="text-center py-20 rounded-3xl bg-slate-900/40 border border-white/5">
            <Newspaper className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">
              Nenhuma notícia encontrada no momento.
            </p>
          </div>
        )}

        <AdBanner slot={ADSENSE_SLOTS.news} format="horizontal" className="mt-12" />
      </div>
    </main>
  );
}
