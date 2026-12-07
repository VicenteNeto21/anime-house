'use client';

import { useState, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Anime } from '@/lib/api';
import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, ChevronLeft, ChevronRight, Play } from 'lucide-react';

interface AiringSchedule {
  id: number;
  airingAt: number;
  episode: number;
  media: Anime;
}

function formatShortCountdown(airingAtSec: number, nowMs: number): string {
  const diffMin = Math.round((airingAtSec * 1000 - nowMs) / 60000);
  if (diffMin <= 0) return 'No Ar';
  if (diffMin < 60) return `${diffMin}m`;
  const hours = Math.floor(diffMin / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

export default function CalendarClient({ schedules }: { schedules: AiringSchedule[] }) {
  const [activeDay, setActiveDay] = useState(new Date().getDay());
  const [now, setNow] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  });

  const days = [
    { label: 'Dom', value: 0 },
    { label: 'Seg', value: 1 },
    { label: 'Ter', value: 2 },
    { label: 'Qua', value: 3 },
    { label: 'Qui', value: 4 },
    { label: 'Sex', value: 5 },
    { label: 'Sáb', value: 6 },
  ];

  const getOrderedDays = () => {
    const today = new Date().getDay();
    const ordered = [];
    for (let i = -3; i <= 3; i++) {
      let day = today + i;
      if (day < 0) day += 7;
      if (day > 6) day -= 7;
      ordered.push(days.find((d) => d.value === day)!);
    }
    return ordered;
  };

  const orderedDays = getOrderedDays();
  const todayDay = new Date().getDay();

  useEffect(() => {
    setNow(Date.now());
  }, []);

  const filteredSchedules = schedules
    .filter((s) => {
      const date = new Date(s.airingAt * 1000);
      return date.getDay() === activeDay && s.media.status !== 'Finalizado';
    })
    .sort((a, b) => a.airingAt - b.airingAt);

  return (
    <section className="container mx-auto px-4 lg:px-8">
      {/* Header moderno */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <span className="w-1 h-5 bg-blue-500 rounded-full" />
          <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-400" />
            Calendário da Semana
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 w-full md:w-auto">
          {/* Pílulas dos dias */}
          <div className="flex items-center gap-1 bg-slate-900/80 border border-white/10 p-1 rounded-xl overflow-x-auto hide-scrollbar w-full md:w-auto">
            {orderedDays.map((day) => {
              const isSelected = activeDay === day.value;
              return (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => setActiveDay(day.value)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {day.value === todayDay ? 'Hoje' : day.label}
                </button>
              );
            })}
          </div>

          {/* Controles do carrossel */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Dia anterior no carrossel"
              className="w-8 h-8 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Próximo no carrossel"
              className="w-8 h-8 rounded-lg bg-slate-900/70 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Link
            href="/calendario"
            className="text-[11px] font-bold text-slate-400 hover:text-blue-400 transition-colors inline-flex items-center gap-1"
          >
            Ver completo
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Carrossel de Lançamentos */}
      <div className="rounded-2xl bg-slate-900/35 border border-white/5 overflow-hidden">
        <div ref={emblaRef} className="p-3 sm:p-4 overflow-hidden">
          <div className="flex gap-3 sm:gap-4">
            {filteredSchedules.length > 0 ? (
              filteredSchedules.map((item) => {
                const isReleased = now > 0 && item.airingAt * 1000 <= now;
                const timeStr = new Date(item.airingAt * 1000).toLocaleTimeString('pt-BR', {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <Link
                    key={item.id}
                    href={isReleased ? `/player/${item.media.id}/${item.episode}` : `/anime/${item.media.id}`}
                    className="flex-none w-32 sm:w-40 group"
                  >
                    <div className="relative aspect-[2/3] rounded-xl overflow-hidden border border-white/10 group-hover:border-blue-500/45 mb-2 bg-slate-900 transition-colors">
                      <Image
                        src={item.media.poster}
                        alt={item.media.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="160px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-transparent to-black/35" />

                      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                        <span className="px-1.5 py-0.5 rounded bg-black/75 border border-white/10 text-[9px] font-black text-white">
                          {timeStr}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                            isReleased
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {now > 0 ? formatShortCountdown(item.airingAt, now) : 'Hoje'}
                        </span>
                      </div>

                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                        <span className="text-[10px] font-black text-blue-300 uppercase">
                          EP {item.episode.toString().padStart(2, '0')}
                        </span>
                        {isReleased && (
                          <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Play className="w-3 h-3 fill-current ml-0.5" />
                          </span>
                        )}
                      </div>
                    </div>

                    <h3 className="text-xs font-bold text-white line-clamp-1 group-hover:text-blue-300 transition-colors">
                      {item.media.title}
                    </h3>
                  </Link>
                );
              })
            ) : (
              <div className="w-full py-10 text-center text-slate-400 text-xs">
                Nenhum lançamento previsto para este dia.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
