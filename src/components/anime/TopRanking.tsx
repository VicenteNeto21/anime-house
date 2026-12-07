import { AniListAPI, Anime } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { Star, ChevronRight, Trophy } from 'lucide-react';

export default async function TopRanking() {
  const { media: topAnimes } = await AniListAPI.browse({ 
    sort: 'SCORE_DESC', 
    perPage: 10 
  });

  if (!topAnimes || topAnimes.length === 0) return null;

  const renderItem = (anime: Anime, rank: number) => {
    const rankColor = rank === 1 ? 'text-yellow-500' : rank === 2 ? 'text-slate-200' : rank === 3 ? 'text-orange-500' : 'text-slate-500';
    
    return (
      <Link
        key={anime.id}
        href={`/anime/${anime.id}`}
        className="flex items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-xl bg-slate-900/40 border border-white/5 hover:bg-slate-900/80 hover:border-blue-500/30 transition-all group w-full"
      >
        <div className={`text-lg sm:text-xl font-black ${rankColor} w-8 sm:w-10 shrink-0 text-center italic`}>#{rank}</div>
        
        <div className="relative w-12 h-16 flex-shrink-0 rounded-lg overflow-hidden border border-white/10 bg-slate-800">
          <Image 
            src={anime.poster} 
            alt={anime.title} 
            fill 
            className="object-cover group-hover:scale-110 transition-transform duration-500"
            sizes="48px"
          />
        </div>

        <div className="flex-grow min-w-0">
          <h4 className="text-[13px] font-bold text-white line-clamp-1 group-hover:text-blue-400 transition-colors uppercase tracking-tight">
            {anime.title}
          </h4>
          <div className="flex items-center gap-3 mt-1">
            <div className="flex items-center gap-1 text-yellow-500 text-[9px] font-black uppercase">
              <Star className="w-2.5 h-2.5 fill-current" />
              <span>{anime.rating}</span>
            </div>
            <span className="text-[9px] text-slate-500 font-black uppercase tracking-tighter">
              {anime.format} • {anime.year}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center w-7 h-7 shrink-0 rounded-full bg-slate-800/50 border border-white/5 group-hover:bg-blue-600 transition-colors">
          <ChevronRight className="w-3 h-3 text-white/50 group-hover:text-white" />
        </div>
      </Link>
    );
  };

  return (
    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between mb-5 sm:mb-8">
          <div className="flex items-center gap-3 min-w-0">
            <Trophy className="w-5 h-5 text-yellow-500 shrink-0" />
            <h2 className="text-[15px] sm:text-xl font-black uppercase tracking-tighter text-white truncate">Ranking Global</h2>
            <span className="px-2 py-0.5 bg-slate-800 text-[8px] font-black text-slate-400 rounded uppercase border border-white/5 tracking-widest ml-1 sm:ml-2 shrink-0">
              AniList Score
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          {topAnimes.map((anime, index) => renderItem(anime, index + 1))}
        </div>
      </div>
    </section>
  );
}
