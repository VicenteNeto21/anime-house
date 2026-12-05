'use client';

import { useEffect, useState } from 'react';
import { CalendarClock, ArrowLeft } from 'lucide-react';

interface UnreleasedEpisodeBannerProps {
  currentEp: number;
  episodesReleased: number;
  nextAiringEpisode?: {
    episode: number;
    airingAt: number;
  };
  onGoToLatest: (ep: number) => void;
}

function formatCountdown(targetSeconds: number, nowSeconds: number): string {
  const diff = Math.max(0, targetSeconds - nowSeconds);
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const mins = Math.floor((diff % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default function UnreleasedEpisodeBanner({
  currentEp,
  episodesReleased,
  nextAiringEpisode,
  onGoToLatest,
}: UnreleasedEpisodeBannerProps) {
  const [nowSeconds, setNowSeconds] = useState(() => Math.floor(Date.now() / 1000));

  const hasExactDate =
    nextAiringEpisode &&
    nextAiringEpisode.episode === currentEp &&
    nextAiringEpisode.airingAt > nowSeconds;

  useEffect(() => {
    if (!hasExactDate) return;
    const timer = setInterval(() => {
      setNowSeconds(Math.floor(Date.now() / 1000));
    }, 30000);
    return () => clearInterval(timer);
  }, [hasExactDate]);

  const releaseDateText = hasExactDate
    ? new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(nextAiringEpisode.airingAt * 1000))
    : null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-10 h-10 shrink-0 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
          <CalendarClock className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <p className="text-xs font-black uppercase tracking-wider text-amber-300">
            Episódio {currentEp} ainda não foi lançado
          </p>
          <p className="text-xs text-slate-300 mt-0.5">
            {hasExactDate && releaseDateText ? (
              <>
                Estreia prevista no Japão em{' '}
                <strong className="text-white">{releaseDateText}</strong> (falta{' '}
                <strong className="text-amber-300 tabular-nums">
                  {formatCountdown(nextAiringEpisode.airingAt, nowSeconds)}
                </strong>
                ).
              </>
            ) : (
              'Este episódio ainda não foi transmitido oficialmente, então os servidores podem estar vazios.'
            )}
          </p>
        </div>
      </div>

      {episodesReleased > 0 && currentEp > episodesReleased && (
        <button
          type="button"
          onClick={() => onGoToLatest(episodesReleased)}
          className="shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Ir para EP {episodesReleased}
        </button>
      )}
    </div>
  );
}
