'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Anime } from '@/lib/api';
import { translateEpisodeTitle, formatEpisodeLabel } from '@/lib/episodeTitles';
import { Search, Play, X } from 'lucide-react';

interface EpisodeSidebarProps {
  anime: Anime;
  currentEp: number;
  totalEps: number;
  id: string;
}

const CHUNK_SIZE = 50;

export default function EpisodeSidebar({
  anime,
  currentEp,
  totalEps,
  id,
}: EpisodeSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const initialChunk = Math.max(0, Math.floor((currentEp - 1) / CHUNK_SIZE));
  const [selectedChunk, setSelectedChunk] = useState(initialChunk);

  const episodes = useMemo(
    () => Array.from({ length: totalEps }, (_, i) => i + 1),
    [totalEps]
  );

  const chunks = useMemo(() => {
    if (totalEps <= CHUNK_SIZE) return [];
    const totalChunks = Math.ceil(totalEps / CHUNK_SIZE);
    return Array.from({ length: totalChunks }, (_, idx) => {
      const start = idx * CHUNK_SIZE + 1;
      const end = Math.min((idx + 1) * CHUNK_SIZE, totalEps);
      return { idx, label: `${start}–${end}` };
    });
  }, [totalEps]);

  const visibleEps = useMemo(() => {
    const trimmed = searchQuery.trim();
    if (trimmed) {
      return episodes.filter((ep) => ep.toString().includes(trimmed));
    }
    if (chunks.length > 0) {
      const start = selectedChunk * CHUNK_SIZE;
      return episodes.slice(start, start + CHUNK_SIZE);
    }
    return episodes;
  }, [episodes, searchQuery, chunks.length, selectedChunk]);

  return (
    <div className="bg-slate-900/50 border border-white/10 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
            <span className="w-1 h-4 bg-blue-600 rounded-full" />
            Episódios
          </h3>
          <span className="text-[10px] font-bold text-slate-400 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
            {totalEps} eps
          </span>
        </div>

        {/* Search episodes */}
        {totalEps > 12 && (
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-950/70 border border-white/10 focus-within:border-blue-500 rounded-xl transition-colors">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              inputMode="numeric"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ir para episódio..."
              className="w-full bg-transparent border-none text-base sm:text-xs font-medium text-white placeholder:text-slate-500 focus:outline-none"
              aria-label="Buscar número do episódio"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Limpar busca de episódio"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Paginação por blocos de 50 episódios */}
        {chunks.length > 0 && !searchQuery && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
            {chunks.map((c) => (
              <button
                key={c.idx}
                type="button"
                onClick={() => setSelectedChunk(c.idx)}
                className={`min-h-[36px] px-3 py-1.5 shrink-0 rounded-lg text-[10px] font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                  selectedChunk === c.idx
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-white/[0.03] border-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Episode List */}
      <div className="flex flex-col gap-1 max-h-[380px] lg:max-h-[560px] overflow-y-auto overscroll-contain p-2 custom-scrollbar">
        {visibleEps.map((epNum) => {
          const isActive = epNum === currentEp;
          const epData = anime.streamingEpisodes?.[epNum - 1];
          const epTitle = epData?.title
            ? translateEpisodeTitle(epData.title, epNum)
            : undefined;

          return (
            <Link
              key={epNum}
              href={`/player/${id}/${epNum}`}
              className={`flex items-center gap-3 min-h-[52px] px-3 py-2.5 rounded-xl border transition-colors ${
                isActive
                  ? 'bg-blue-600/15 border-blue-500/40'
                  : 'bg-transparent border-transparent hover:bg-white/[0.04] hover:border-white/5'
              }`}
            >
              {epData?.thumbnail ? (
                <div className="relative w-20 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-slate-800 border border-white/10">
                  <Image
                    src={epData.thumbnail}
                    alt={`EP ${epNum}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                  {isActive && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/55">
                      <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                        <Play className="w-2.5 h-2.5 text-white fill-current ml-0.5" />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs flex-shrink-0 border ${
                    isActive
                      ? 'bg-blue-600 text-white border-blue-400/40'
                      : 'bg-slate-800/70 text-slate-300 border-white/5'
                  }`}
                >
                  {epNum.toString().padStart(2, '0')}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <p className={`text-xs font-bold truncate ${isActive ? 'text-blue-400' : 'text-slate-200'}`}>
                  {formatEpisodeLabel(epNum)}
                </p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {epTitle || `Episódio ${epNum}`}
                </p>
              </div>
            </Link>
          );
        })}

        {visibleEps.length === 0 && (
          <p className="text-center text-xs text-slate-400 py-8">
            Nenhum episódio encontrado.
          </p>
        )}
      </div>
    </div>
  );
}
