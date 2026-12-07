'use client';

import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Anime } from '@/lib/api';
import AnimeCard from '@/components/anime/AnimeCard';

interface HomeV2CarouselRowProps {
  title: string;
  items: Anime[];
  href?: string;
  linkLabel?: string;
  priorityFirst?: boolean;
}

export default function HomeV2CarouselRow({
  title,
  items,
  href,
  linkLabel = 'Ver todos',
  priorityFirst = false,
}: HomeV2CarouselRowProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
    dragFree: true,
  });

  if (!items || items.length === 0) return null;

  return (
    <section className="container mx-auto px-4 lg:px-8">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-1 h-5 bg-blue-500 rounded-full shrink-0" />
          <h2 className="text-base sm:text-xl font-black text-white uppercase tracking-tight truncate">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            aria-label={`Anterior em ${title}`}
            className="hidden sm:flex w-8 h-8 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            aria-label={`Próximo em ${title}`}
            className="hidden sm:flex w-8 h-8 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {href && (
            <Link
              href={href}
              className="ml-1 text-[11px] font-bold text-slate-400 hover:text-blue-400 transition-colors inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
            >
              {linkLabel}
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-3 sm:gap-4">
          {items.map((anime, idx) => (
            <div key={anime.id} className="flex-none w-[142px] sm:w-[178px] md:w-[192px]">
              <AnimeCard anime={anime} priority={priorityFirst && idx < 6} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
