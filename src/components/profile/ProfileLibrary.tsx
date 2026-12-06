'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ButtonLink } from '@/components/ui/Button';
import Pagination from '@/components/ui/Pagination';
import { Star, Plus, Minus, Search, X, Download } from 'lucide-react';
import type { MediaListEntry } from './types';

interface ProfileLibraryProps {
  isGoogleOnly?: boolean;
  hasLists: boolean;
  currentList: MediaListEntry[];
  libraryQuery: string;
  onQueryChange: (q: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  updatingId: number | null;
  onUpdateProgress: (mediaId: number, currentProgress: number, delta: number, entryId?: number) => void;
  onUpdateScore: (mediaId: number, progress: number, score: number, entryId?: number) => void;
  onExportList: (format: 'json' | 'csv') => void;
}

export default function ProfileLibrary({
  isGoogleOnly,
  hasLists,
  currentList,
  libraryQuery,
  onQueryChange,
  currentPage,
  totalPages,
  onPageChange,
  updatingId,
  onUpdateProgress,
  onUpdateScore,
  onExportList,
}: ProfileLibraryProps) {
  return (
    <section className="space-y-5">
      {!isGoogleOnly && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 w-full sm:w-80 bg-slate-900 border border-white/10 focus-within:border-blue-500 rounded-xl px-3.5 transition-colors">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={libraryQuery}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Buscar na minha lista..."
              className="w-full bg-transparent border-none py-2.5 text-xs font-medium text-white focus:outline-none placeholder:text-slate-500"
              aria-label="Buscar na minha biblioteca"
            />
            {libraryQuery && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                aria-label="Limpar busca da biblioteca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {hasLists && (
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => onExportList('csv')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar CSV</span>
              </button>
              <button
                type="button"
                onClick={() => onExportList('json')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-[11px] font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
            </div>
          )}
        </div>
      )}

      {isGoogleOnly ? (
        <div className="bg-slate-900/40 border border-white/10 rounded-3xl p-10 text-center">
          <p className="text-sm text-slate-300 font-medium mb-4">
            Sua conta atual está conectada apenas com o Google. Para gerenciar sua lista de episódios
            sincronizada, conecte também sua conta AniList.
          </p>
          <ButtonLink href="/lista" variant="primary" size="md">
            Explorar Catálogo de Animes
          </ButtonLink>
        </div>
      ) : currentList.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {currentList.map((entry) => {
              const title = entry.media.title.english || entry.media.title.romaji || 'Anime';
              const totalEps = entry.media.episodes || '?';
              return (
                <div
                  key={entry.id}
                  className="bg-slate-900/50 border border-white/5 hover:border-white/15 rounded-2xl overflow-hidden flex flex-col transition-colors group"
                >
                  <Link
                    href={`/anime/${entry.media.id}`}
                    className="relative aspect-[2/3] block overflow-hidden"
                  >
                    <Image
                      src={entry.media.coverImage.large}
                      alt={title}
                      fill
                      sizes="(max-width: 640px) 50vw, 180px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                    <span className="absolute bottom-2 left-2.5 right-2.5 text-xs font-bold text-white line-clamp-2 leading-snug">
                      {title}
                    </span>
                  </Link>

                  <div className="p-2.5 space-y-2 bg-slate-900/80 border-t border-white/5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                        Ep {entry.progress} / {totalEps}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={updatingId === entry.media.id || entry.progress <= 0}
                          onClick={() =>
                            onUpdateProgress(entry.media.id, entry.progress, -1, entry.id)
                          }
                          className="w-6 h-6 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center disabled:opacity-40 cursor-pointer"
                          aria-label="Diminuir episódio"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === entry.media.id}
                          onClick={() =>
                            onUpdateProgress(entry.media.id, entry.progress, 1, entry.id)
                          }
                          className="w-6 h-6 rounded-md bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white flex items-center justify-center disabled:opacity-40 cursor-pointer transition-colors"
                          aria-label="Avançar episódio"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/5">
                      <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        Nota
                      </span>
                      <select
                        value={
                          entry.score
                            ? entry.score > 10
                              ? Math.round(entry.score / 10)
                              : entry.score
                            : 0
                        }
                        disabled={updatingId === entry.media.id}
                        onChange={(e) =>
                          onUpdateScore(
                            entry.media.id,
                            entry.progress,
                            Number(e.target.value),
                            entry.id
                          )
                        }
                        aria-label={`Nota para ${title}`}
                        className="bg-slate-950 border border-white/10 rounded-md px-2 py-0.5 text-[11px] font-bold text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value={0}>—</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
                          <option key={val} value={val}>
                            {val}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            hasNextPage={currentPage < totalPages}
            onPageChange={onPageChange}
            className="mt-8"
          />
        </>
      ) : (
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-12 text-center">
          <p className="text-sm text-slate-400">Nenhum anime nesta categoria ainda.</p>
        </div>
      )}
    </section>
  );
}
