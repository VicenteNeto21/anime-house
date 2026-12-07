'use client';

import { useState, useEffect, useMemo } from 'react';
import { AniListAPI } from '@/lib/api';
import { WatchHistory } from '@/lib/history';
import Image from 'next/image';
import Link from 'next/link';
import {
  CalendarDays,
  LayoutGrid,
  ListFilter,
  Bell,
  ChevronRight,
  Search,
  Clock,
  Play,
  Sparkles,
} from 'lucide-react';
import AdBanner from '@/components/ads/AdBanner';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import SegmentedControl from '@/components/ui/SegmentedControl';
import { ADSENSE_SLOTS } from '@/lib/adsense';

export interface AiringScheduleItem {
  id: number;
  airingAt: number;
  episode: number;
  media: {
    id: number | string;
    title: string;
    poster: string;
    format: string;
  };
}

type StatusFilter = 'all' | 'released' | 'upcoming' | 'watching';

function formatCountdown(airingAtSec: number, nowMs: number): string {
  const diffMin = Math.round((airingAtSec * 1000 - nowMs) / 60000);
  if (diffMin <= 0) return 'Lançado';
  if (diffMin < 60) return `Em ${diffMin}min`;
  const hours = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  if (hours < 24) return mins > 0 ? `Em ${hours}h ${mins}m` : `Em ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Em ${days}d`;
}

function getDateForWeekday(targetDay: number): string {
  const now = new Date();
  const diff = targetDay - now.getDay();
  const d = new Date(now);
  d.setDate(now.getDate() + diff);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function getDayPeriod(airingAtSec: number): 'Madrugada' | 'Manhã' | 'Tarde' | 'Noite' {
  const hour = new Date(airingAtSec * 1000).getHours();
  if (hour < 6) return 'Madrugada';
  if (hour < 12) return 'Manhã';
  if (hour < 18) return 'Tarde';
  return 'Noite';
}

export default function CalendarPageClient({
  initialSchedules,
}: {
  initialSchedules: AiringScheduleItem[];
}) {
  const [schedules, setSchedules] = useState<AiringScheduleItem[]>(initialSchedules);
  const [loading, setLoading] = useState(initialSchedules.length === 0);
  const [activeDay, setActiveDay] = useState(new Date().getDay());
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>('grid');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [currentTime, setCurrentTime] = useState<number>(() => Date.now());
  const [watchedIds, setWatchedIds] = useState<Set<string>>(new Set());

  const [notifications, setNotifications] = useState<number[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('anime_notifications');
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  const days = [
    { label: 'DOM', full: 'Domingo', value: 0 },
    { label: 'SEG', full: 'Segunda', value: 1 },
    { label: 'TER', full: 'Terça', value: 2 },
    { label: 'QUA', full: 'Quarta', value: 3 },
    { label: 'QUI', full: 'Quinta', value: 4 },
    { label: 'SEX', full: 'Sexta', value: 5 },
    { label: 'SÁB', full: 'Sábado', value: 6 },
  ];

  useEffect(() => {
    setCurrentTime(Date.now());

    const ids = new Set<string>(WatchHistory.getAll().map((h) => String(h.id)));
    try {
      const favRaw = localStorage.getItem('ah_local_favorites');
      if (favRaw) {
        const favs = JSON.parse(favRaw) as Array<{ id?: string | number }>;
        for (const f of favs) {
          if (f?.id) ids.add(String(f.id));
        }
      }
    } catch {
      // Ignore parse error
    }
    setWatchedIds(ids);

    const timer = setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (initialSchedules.length > 0) return;

    async function fetchSchedules() {
      try {
        const data = await AniListAPI.getAiringSchedule();
        setSchedules(data);
        setCurrentTime(Date.now());
      } catch (error) {
        console.error('Erro ao buscar calendário:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchSchedules();
  }, [initialSchedules.length]);

  const toggleNotification = (id: number) => {
    const updated = notifications.includes(id)
      ? notifications.filter((n) => n !== id)
      : [...notifications, id];
    setNotifications(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('anime_notifications', JSON.stringify(updated));
    }
  };

  const countsByDay = useMemo(() => {
    const counts = new Map<number, number>();
    for (const s of schedules) {
      const day = new Date(s.airingAt * 1000).getDay();
      counts.set(day, (counts.get(day) || 0) + 1);
    }
    return counts;
  }, [schedules]);

  const daySchedules = useMemo(() => {
    return schedules
      .filter((s) => new Date(s.airingAt * 1000).getDay() === activeDay)
      .sort((a, b) => a.airingAt - b.airingAt);
  }, [schedules, activeDay]);

  const filteredSchedules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return daySchedules.filter((s) => {
      if (q && !s.media.title.toLowerCase().includes(q)) return false;
      const isReleased = currentTime > 0 && s.airingAt * 1000 <= currentTime;
      if (statusFilter === 'released' && !isReleased) return false;
      if (statusFilter === 'upcoming' && isReleased) return false;
      if (statusFilter === 'watching' && !watchedIds.has(String(s.media.id))) return false;
      return true;
    });
  }, [daySchedules, query, statusFilter, currentTime, watchedIds]);

  const spotlightItem = useMemo(() => {
    if (daySchedules.length === 0) return null;
    const upcoming = daySchedules.find((s) => currentTime > 0 && s.airingAt * 1000 > currentTime);
    return upcoming || daySchedules[daySchedules.length - 1];
  }, [daySchedules, currentTime]);

  const releasedTodayCount = useMemo(
    () => daySchedules.filter((s) => currentTime > 0 && s.airingAt * 1000 <= currentTime).length,
    [daySchedules, currentTime]
  );

  const groupedTimeline = useMemo(() => {
    const order: Array<'Madrugada' | 'Manhã' | 'Tarde' | 'Noite'> = [
      'Madrugada',
      'Manhã',
      'Tarde',
      'Noite',
    ];
    const groups = new Map<string, AiringScheduleItem[]>();
    for (const p of order) groups.set(p, []);
    for (const item of filteredSchedules) {
      const period = getDayPeriod(item.airingAt);
      groups.get(period)?.push(item);
    }
    return order
      .map((period) => ({ period, items: groups.get(period) || [] }))
      .filter((g) => g.items.length > 0);
  }, [filteredSchedules]);

  return (
    <main className="container mx-auto px-4 lg:px-8 pt-20 sm:pt-24 pb-24 lg:pb-20">
      <div className="mb-5">
        <Breadcrumbs items={[{ label: 'Calendário' }]} />
      </div>

      {/* Hero Editorial do Calendário */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0b1326] via-slate-900/95 to-[#060913] p-6 sm:p-8 mb-8">
        {spotlightItem?.media.poster && (
          <Image
            src={spotlightItem.media.poster}
            alt=""
            fill
            aria-hidden="true"
            className="object-cover opacity-15 blur-2xl scale-110 pointer-events-none"
          />
        )}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-widest">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Agenda Semanal • Horário Local</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-white">
              Calendário de Lançamentos
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {days.find((d) => d.value === activeDay)?.full} ({getDateForWeekday(activeDay)}) tem{' '}
              <strong className="text-white">{daySchedules.length}</strong> lançamentos previstos •{' '}
              <strong className="text-emerald-400">{releasedTodayCount} já disponíveis</strong>.
            </p>
          </div>

          {spotlightItem && (
            <Link
              href={
                currentTime > 0 && spotlightItem.airingAt * 1000 <= currentTime
                  ? `/player/${spotlightItem.media.id}/${spotlightItem.episode}`
                  : `/anime/${spotlightItem.media.id}`
              }
              className="group flex items-center gap-4 p-3.5 rounded-2xl bg-black/40 backdrop-blur-md border border-white/10 hover:border-blue-500/40 transition-all lg:w-96 shrink-0"
            >
              <div className="relative w-14 h-20 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-white/10">
                <Image
                  src={spotlightItem.media.poster}
                  alt={spotlightItem.media.title}
                  fill
                  sizes="56px"
                  className="object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-blue-400">
                  <Clock className="w-3 h-3" />
                  {currentTime > 0 && spotlightItem.airingAt * 1000 <= currentTime
                    ? 'Último Lançado'
                    : `Próximo • ${formatCountdown(spotlightItem.airingAt, currentTime)}`}
                </span>
                <p className="text-sm font-black text-white truncate mt-0.5 group-hover:text-blue-300">
                  {spotlightItem.media.title}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Episódio {spotlightItem.episode.toString().padStart(2, '0')} •{' '}
                  {new Date(spotlightItem.airingAt * 1000).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0" />
            </Link>
          )}
        </div>
      </section>

      {/* Seletor de Dias com Data Real */}
      <div className="flex md:grid md:grid-cols-7 gap-2 mb-6 overflow-x-auto hide-scrollbar snap-x snap-mandatory pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {days.map((day) => {
          const isToday = new Date().getDay() === day.value;
          const isSelected = activeDay === day.value;
          const count = countsByDay.get(day.value) || 0;

          return (
            <button
              key={day.value}
              onClick={() => setActiveDay(day.value)}
              className={`shrink-0 snap-start min-w-[78px] md:min-w-0 py-3 px-2 rounded-2xl border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-600/20'
                  : 'bg-slate-900/50 border-white/5 text-slate-400 hover:text-white hover:bg-slate-900 hover:border-white/15'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-black tracking-widest">{day.label}</span>
                {isToday && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-emerald-400'
                    }`}
                    title="Hoje"
                  />
                )}
              </div>
              <span className={`text-[10px] font-semibold ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                {getDateForWeekday(day.value)}
              </span>
              <span
                className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400'
                }`}
              >
                {count} ep{count === 1 ? '' : 's'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Barra de Controles: Filtros + Busca + Modo de Visualização */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-8 bg-slate-900/40 border border-white/5 p-3 rounded-2xl">
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-0.5 sm:flex-wrap">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'released', label: 'Já Lançados' },
              { id: 'upcoming', label: 'Em Breve' },
              { id: 'watching', label: 'Meus Acompanhados' },
            ] as Array<{ id: StatusFilter; label: string }>
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`shrink-0 min-h-[38px] whitespace-nowrap px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950/70 border border-white/10 focus-within:border-blue-500 rounded-xl px-3 py-2 flex-1 sm:w-56 transition-colors">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar anime..."
              aria-label="Buscar anime no calendário"
              className="w-full bg-transparent text-base sm:text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <SegmentedControl
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'grid', label: 'Grade', icon: <LayoutGrid className="w-3.5 h-3.5" /> },
              {
                value: 'timeline',
                label: 'Agenda',
                icon: <ListFilter className="w-3.5 h-3.5" />,
              },
            ]}
          />
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-3 animate-pulse">
              <div className="aspect-[2/3] bg-slate-900 rounded-2xl border border-white/5" />
              <div className="h-4 bg-slate-900 rounded-lg w-3/4" />
              <div className="h-3 bg-slate-900 rounded-lg w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredSchedules.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredSchedules.map((item) => {
              const isReleased = currentTime > 0 && item.airingAt * 1000 <= currentTime;
              const isWatched = watchedIds.has(String(item.media.id));
              const timeStr = new Date(item.airingAt * 1000).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={item.id}
                  className="group relative aspect-[2/3] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 hover:border-blue-500/50 transition-all duration-300"
                >
                  <Link
                    href={isReleased ? `/player/${item.media.id}/${item.episode}` : `/anime/${item.media.id}`}
                    className="block w-full h-full relative"
                  >
                    <Image
                      src={item.media.poster}
                      alt={item.media.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 15vw"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-[#05080f]/35 to-black/40" />

                    {/* Top Bar */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 z-20">
                      <span className="px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm border border-white/10 text-[10px] font-black text-white">
                        {timeStr}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase ${
                          isReleased
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-blue-600/90 text-white'
                        }`}
                      >
                        {isReleased ? 'No Ar' : formatCountdown(item.airingAt, currentTime)}
                      </span>
                    </div>

                    {/* Bottom Info Overlay */}
                    <div className="absolute bottom-0 inset-x-0 p-3 z-20">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-blue-400">
                          EP {item.episode.toString().padStart(2, '0')}
                        </span>
                        {isWatched && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-indigo-500/30 border border-indigo-400/30 text-[8px] font-black text-indigo-200 uppercase">
                            <Sparkles className="w-2.5 h-2.5" />
                            Seguindo
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs font-black text-white line-clamp-2 leading-snug group-hover:text-blue-300 transition-colors">
                        {item.media.title}
                      </h3>
                    </div>
                  </Link>

                  {isReleased ? (
                    <Link
                      href={`/player/${item.media.id}/${item.episode}`}
                      aria-label={`Assistir ${item.media.title}`}
                      className="absolute bottom-3 right-3 w-8 h-8 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center z-30 shadow-lg opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                    </Link>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleNotification(item.id);
                      }}
                      aria-label="Notificar episódio"
                      className={`absolute top-10 right-2.5 w-7 h-7 rounded-lg flex items-center justify-center transition-all z-30 cursor-pointer ${
                        notifications.includes(item.id)
                          ? 'bg-yellow-500 text-white'
                          : 'bg-black/60 text-white/60 hover:text-white hover:bg-black/80'
                      }`}
                    >
                      <Bell
                        className={`w-3.5 h-3.5 ${notifications.includes(item.id) ? 'animate-bounce' : ''}`}
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-8">
            {groupedTimeline.map((group) => (
              <div key={group.period} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black uppercase tracking-widest text-blue-400">
                    {group.period}
                  </span>
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[10px] font-bold text-slate-500">
                    {group.items.length} episódio{group.items.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {group.items.map((item) => {
                    const isReleased = currentTime > 0 && item.airingAt * 1000 <= currentTime;
                    return (
                      <Link
                        key={item.id}
                        href={
                          isReleased
                            ? `/player/${item.media.id}/${item.episode}`
                            : `/anime/${item.media.id}`
                        }
                        className="bg-slate-900/50 border border-white/5 rounded-2xl p-3 flex items-center gap-4 hover:bg-slate-900 hover:border-blue-500/35 transition-all group"
                      >
                        <span className="text-xs font-black text-white bg-slate-950 border border-white/10 px-2.5 py-2 rounded-xl shrink-0">
                          {new Date(item.airingAt * 1000).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>

                        <div className="relative w-11 h-16 rounded-xl overflow-hidden shrink-0 border border-white/10">
                          <Image
                            src={item.media.poster}
                            alt={item.media.title}
                            fill
                            className="object-cover"
                            sizes="44px"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs sm:text-sm font-black text-white group-hover:text-blue-400 transition-colors truncate">
                            {item.media.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Ep {item.episode.toString().padStart(2, '0')} • {item.media.format}
                          </p>
                        </div>

                        {isReleased ? (
                          <span className="px-2.5 py-1 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[9px] font-black rounded-lg uppercase inline-flex items-center gap-1 shrink-0">
                            <Play className="w-2.5 h-2.5 fill-current" />
                            Assistir
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[9px] font-black rounded-lg uppercase shrink-0">
                            {formatCountdown(item.airingAt, currentTime)}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="py-20 text-center rounded-3xl bg-slate-900/40 border border-white/5 text-slate-400 text-sm">
          Nenhum lançamento encontrado com os filtros atuais neste dia.
        </div>
      )}

      <AdBanner slot={ADSENSE_SLOTS.calendar} format="horizontal" className="mt-12" />
    </main>
  );
}
