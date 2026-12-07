'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { CalendarClock, ChevronRight, Sparkles } from 'lucide-react';
import { usePlayerStore } from '@/stores/usePlayerStore';

const emptySubscribe = () => () => {};

interface SeasonStatus {
  key: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL';
  label: string;
  year: number;
  daysLeft: number;
  hoursLeft: number;
  progressPct: number;
  endDateStr: string;
}

function computeSeasonStatus(now = new Date()): SeasonStatus {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0..11

  let key: SeasonStatus['key'] = 'FALL';
  let label = 'Outono';
  let start = new Date(year, 9, 1, 0, 0, 0);
  let end = new Date(year, 11, 31, 23, 59, 59);

  if (month < 3) {
    key = 'WINTER';
    label = 'Inverno';
    start = new Date(year, 0, 1, 0, 0, 0);
    end = new Date(year, 2, 31, 23, 59, 59);
  } else if (month < 6) {
    key = 'SPRING';
    label = 'Primavera';
    start = new Date(year, 3, 1, 0, 0, 0);
    end = new Date(year, 5, 30, 23, 59, 59);
  } else if (month < 9) {
    key = 'SUMMER';
    label = 'Verão';
    start = new Date(year, 6, 1, 0, 0, 0);
    end = new Date(year, 8, 30, 23, 59, 59);
  }

  const totalMs = Math.max(1, end.getTime() - start.getTime());
  const remainingMs = Math.max(0, end.getTime() - now.getTime());
  const elapsedMs = Math.min(totalMs, Math.max(0, now.getTime() - start.getTime()));

  const daysLeft = Math.floor(remainingMs / (1000 * 60 * 60 * 24));
  const hoursLeft = Math.floor((remainingMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const progressPct = Math.round((elapsedMs / totalMs) * 100);
  const endDateStr = end.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

  return { key, label, year, daysLeft, hoursLeft, progressPct, endDateStr };
}

export default function SeasonBanner() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const showSeasonBanner = usePlayerStore((s) => s.showSeasonBanner);
  const [season, setSeason] = useState<SeasonStatus>(() => computeSeasonStatus());

  useEffect(() => {
    if (!showSeasonBanner) return;
    const timer = setInterval(() => setSeason(computeSeasonStatus()), 60_000);
    return () => clearInterval(timer);
  }, [showSeasonBanner]);

  if (!isClient || !showSeasonBanner) {
    return null;
  }

  return (
    <section className="container mx-auto px-4 lg:px-8 pt-6">
      <div className="rounded-2xl border border-white/10 bg-slate-900/50 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-black uppercase tracking-tight text-white">
                Temporada Atual: {season.label} {season.year}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-500/15 border border-blue-500/30 text-[10px] font-black text-blue-300 uppercase">
                {season.daysLeft === 0
                  ? `Encerra em ${season.hoursLeft}h`
                  : `Encerra em ${season.daysLeft}d ${season.hoursLeft}h`}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-1.5">
              <div className="w-32 sm:w-44 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${season.progressPct}%` }}
                />
              </div>
              <span className="text-[11px] text-slate-400">
                {season.progressPct}% concluída • Fim em {season.endDateStr}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/natal"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-black uppercase tracking-wider transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Especial Natal &amp; Ano Novo
          </Link>

          <Link
            href={`/lista?year=${season.year}&season=${season.key}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-wider transition-colors"
          >
            Ver Temporada
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
