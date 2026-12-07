'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Play, Info, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { AniListAPI, type Anime } from '@/lib/api';

function cleanSynopsis(html?: string): string {
  if (!html) return '';
  return html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim();
}

export default function HomeV2Client({ heroItems }: { heroItems: Anime[] }) {
  const [heroIdx, setHeroIdx] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (heroItems.length <= 1 || prefersReduced) return;

    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroItems.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [heroItems.length, prefersReduced]);

  if (!heroItems || heroItems.length === 0) return null;

  const current = heroItems[heroIdx] || heroItems[0];
  const backdrop = current.banner || current.poster;
  const formatPt = current.format
    ? AniListAPI.maps.formats[current.format] || current.format
    : '';

  return (
    <section
      aria-label="Destaque Principal"
      className="relative w-full min-h-[460px] sm:min-h-[540px] flex items-end overflow-hidden bg-[#05080f] border-b border-white/5"
    >
      <AnimatePresence mode="wait">
        {backdrop && (
          <motion.div
            key={`bg-${current.id}`}
            initial={prefersReduced ? false : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.75, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <Image
              src={backdrop}
              alt={current.title}
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover object-center"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vinheta direcional: preserva a arte vibrante na direita/centro e garante leitura à esquerda */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#05080f] via-[#05080f]/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-[#05080f]/20 to-[#05080f]/35" />

      {/* Setas laterais discretas */}
      {heroItems.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setHeroIdx((p) => (p - 1 + heroItems.length) % heroItems.length)}
            aria-label="Anime anterior"
            className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/75 border border-white/10 text-white items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setHeroIdx((p) => (p + 1) % heroItems.length)}
            aria-label="Próximo anime"
            className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/75 border border-white/10 text-white items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      <div className="container mx-auto px-4 lg:px-8 pt-24 pb-8 sm:pt-28 sm:pb-10 relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${current.id}`}
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="max-w-2xl space-y-4"
          >
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-wider">
                Em Alta #{heroIdx + 1}
              </span>
              {current.rating && current.rating !== 'N/A' && (
                <span className="inline-flex items-center gap-1 text-amber-400 font-black">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {current.rating}% aprovação
                </span>
              )}
              {current.year && current.year !== '??' && (
                <span className="text-slate-200">{current.year}</span>
              )}
              {formatPt && (
                <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200 text-[10px] uppercase tracking-wider">
                  {formatPt}
                </span>
              )}
              {current.episodes && current.episodes !== '??' && (
                <span className="text-slate-300 text-[11px]">
                  • {current.episodes} episódios
                </span>
              )}
              {current.genres?.slice(0, 3).map((g, idx) => (
                <span
                  key={g}
                  className={`text-slate-200 text-[11px] ${idx > 0 ? 'hidden sm:inline' : ''}`}
                >
                  • {AniListAPI.maps.genres[g] || g}
                </span>
              ))}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.05] line-clamp-2">
              {current.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300/90 line-clamp-3 leading-relaxed max-w-xl">
              {cleanSynopsis(current.description)}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <Link
                href={`/player/${current.id}/1`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors w-full sm:w-auto"
              >
                <Play className="w-4 h-4 fill-current" />
                Assistir Agora
              </Link>
              <Link
                href={`/anime/${current.id}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition-colors backdrop-blur-sm w-full sm:w-auto"
              >
                <Info className="w-4 h-4" />
                Mais Informações
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Pôster vertical nítido + indicadores */}
        <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
          <AnimatePresence mode="wait">
            {current.poster && (
              <motion.div
                key={`poster-${current.id}`}
                initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="hidden lg:block"
              >
                <Link
                  href={`/anime/${current.id}`}
                  className="block relative w-40 aspect-[2/3] rounded-2xl overflow-hidden border border-white/15 bg-slate-900 hover:border-blue-400/60 transition-colors"
                >
                  <Image
                    src={current.poster}
                    alt={current.title}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {heroItems.length > 1 && (
            <div className="flex items-center gap-2">
              {heroItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={`Selecionar ${item.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === heroIdx ? 'w-8 bg-blue-500' : 'w-2.5 bg-white/25 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
