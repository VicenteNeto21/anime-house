'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import type { ProfileUser } from './types';

interface ProfileFavoritesProps {
  favourites?: ProfileUser['favourites'];
}

export default function ProfileFavorites({ favourites }: ProfileFavoritesProps) {
  const animeNodes = favourites?.anime?.nodes || [];
  const charNodes = favourites?.characters?.nodes || [];

  if (animeNodes.length === 0 && charNodes.length === 0) return null;

  return (
    <div className="space-y-6">
      {animeNodes.length > 0 && (
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-white mb-5 flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            Animes Favoritos
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {animeNodes.map((fav) => {
              const favTitle = fav.title.english || fav.title.romaji || 'Anime';
              return (
                <Link key={fav.id} href={`/anime/${fav.id}`} className="group block">
                  <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-white/10 group-hover:border-blue-500/40 mb-2 bg-slate-800 transition-colors">
                    <Image
                      src={fav.coverImage.large}
                      alt={favTitle}
                      fill
                      sizes="140px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <p className="text-[11px] font-bold text-slate-300 group-hover:text-white line-clamp-1">
                    {favTitle}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {charNodes.length > 0 && (
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-white mb-5">
            Personagens Favoritos
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {charNodes.map((char) => (
              <div key={char.id} className="text-center">
                <div className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 mb-2 bg-slate-800">
                  <Image
                    src={char.image.large}
                    alt={char.name.full}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <p className="text-[10px] font-bold text-slate-300 line-clamp-1">{char.name.full}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
