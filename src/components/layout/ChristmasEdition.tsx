'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Sparkles, X } from 'lucide-react';
import { useChristmasTheme } from '@/hooks/useChristmasTheme';
import { CHRISTMAS_BANNER_DISMISSED_KEY } from '@/lib/christmas';

interface Snowflake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const SNOWFLAKES: Snowflake[] = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  left: `${((i * 41 + 7) % 94) + 3}%`,
  size: (i % 2) + 2,
  duration: `${10 + (i % 5) * 2}s`,
  delay: `-${(i % 7) * 1.5}s`,
  opacity: 0.2 + (i % 3) * 0.1,
}));

const GARLAND_COLORS = [
  'bg-red-400 shadow-red-400/60',
  'bg-emerald-400 shadow-emerald-400/60',
  'bg-amber-300 shadow-amber-300/60',
  'bg-sky-400 shadow-sky-400/60',
];

export default function ChristmasEdition() {
  const pathname = usePathname();
  const { isActive, daysLeft, reducedMotion } = useChristmasTheme();
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    setBannerDismissed(sessionStorage.getItem(CHRISTMAS_BANNER_DISMISSED_KEY) === 'true');
  }, []);

  // Não exibir efeitos dentro do player para não distrair
  if (!isActive || pathname?.startsWith('/player')) {
    return null;
  }

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    sessionStorage.setItem(CHRISTMAS_BANNER_DISMISSED_KEY, 'true');
  };

  return (
    <>
      <style jsx global>{`
        @keyframes ah-snowfall {
          0% {
            transform: translate3d(0, -10vh, 0);
          }
          50% {
            transform: translate3d(14px, 50vh, 0);
          }
          100% {
            transform: translate3d(-10px, 105vh, 0);
          }
        }
      `}</style>

      {/* Neve sutil em primeiro plano sem bloquear cliques */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
        >
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="absolute top-0 rounded-full bg-white"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                opacity: flake.opacity,
                willChange: 'transform',
                animation: `ah-snowfall ${flake.duration} linear ${flake.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Card discreto no canto */}
      {!bannerDismissed && (
        <div className="hidden lg:block fixed bottom-4 left-4 z-40 max-w-xs sm:max-w-sm">
          <div className="relative overflow-hidden rounded-2xl bg-[#0b1222]/90 backdrop-blur-md border border-emerald-500/25 shadow-2xl px-4 py-3 pr-9">
            <div aria-hidden="true" className="flex items-center gap-2 mb-1.5">
              {Array.from({ length: 10 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full shadow-sm ${
                    GARLAND_COLORS[idx % GARLAND_COLORS.length]
                  } ${reducedMotion ? '' : 'animate-pulse'}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>Edição Especial de Natal</span>
            </div>

            <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
              {daysLeft === 0
                ? 'Feliz Natal! Aproveite os melhores animes hoje.'
                : daysLeft === 1
                  ? 'Falta 1 dia para o Natal • Ativo até 25/12.'
                  : `Faltam ${daysLeft} dias para o Natal • Ativo até 25/12.`}
            </p>

            <button
              type="button"
              onClick={handleDismissBanner}
              aria-label="Fechar aviso da Edição de Natal"
              className="absolute top-2.5 right-2.5 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
