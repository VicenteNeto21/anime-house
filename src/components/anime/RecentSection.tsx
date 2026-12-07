import { AniListAPI } from '@/lib/api';
import Link from 'next/link';
import EpisodeCard from './EpisodeCard';
import Pagination from '@/components/ui/Pagination';
import { PlayCircle, ChevronRight } from 'lucide-react';

interface RecentSectionProps {
  page?: number;
}

export default async function RecentSection({ page = 1 }: RecentSectionProps) {
  const { animes, pageInfo } = await AniListAPI.getRecent(page, 20);
  const activeAnimes = animes.filter((anime) => anime.status !== 'Finalizado');

  if (!activeAnimes || activeAnimes.length === 0) return null;

  // Gerar dados para a paginação padronizada (evita páginas profundas vazias após filtro)
  const totalPages = Math.min(pageInfo?.lastPage || 1, 25);
  const current = pageInfo?.currentPage || 1;

  return (
    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between gap-2 sm:gap-3 mb-5 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <PlayCircle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 shrink-0" />
            <h2 className="text-[15px] sm:text-xl font-black text-white uppercase tracking-tight truncate">
              Últimos Lançamentos
            </h2>
          </div>
          <Link 
            href="/lista?sort=START_DATE_DESC" 
            className="text-[10px] font-black uppercase tracking-wider sm:tracking-[0.2em] text-slate-500 hover:text-blue-500 transition-colors flex items-center gap-1 sm:gap-2 group whitespace-nowrap shrink-0"
          >
            Ver Todos
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
          {activeAnimes.map((anime, index) => (
            <EpisodeCard key={`recent-${anime.id}-${index}`} anime={anime} hideIfCompleted />
          ))}
        </div>

        {/* Paginação padronizada */}
        <Pagination
          currentPage={current}
          totalPages={totalPages}
          hasNextPage={pageInfo?.hasNextPage}
          baseUrl="/"
          scroll={false}
          className="mt-10 sm:mt-16"
        />
      </div>
    </section>
  );
}



