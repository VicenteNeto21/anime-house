import { Database, ExternalLink, Star } from 'lucide-react';
import type { SourceStat } from '@/lib/multiSource';

interface MultiSourceStatsProps {
  sources: SourceStat[];
}

export default function MultiSourceStats({ sources }: MultiSourceStatsProps) {
  if (!sources || sources.length === 0) return null;

  return (
    <section id="multi-source-data">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Dados e Notas Multi-Fonte
        </h2>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-blue-500" />
          AniList • MAL • Kitsu • TMDB
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {sources.map((src) => {
          const cardContent = (
            <div className="h-full bg-slate-900/40 border border-white/5 hover:border-white/15 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all group">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: src.accentColor }}
                  />
                  <span className="text-sm font-black text-white tracking-tight">
                    {src.name}
                  </span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-white/5 text-slate-400">
                  {src.badge}
                </span>
              </div>

              <div>
                {src.score ? (
                  <div className="flex items-center gap-1.5 text-xl font-black text-white">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
                    <span>{src.score}</span>
                  </div>
                ) : (
                  <p className="text-xs font-bold text-slate-400">Ficha Catalogada</p>
                )}

                {src.secondaryLabel && (
                  <p className="text-[11px] font-medium text-slate-400 mt-1">
                    {src.secondaryLabel}
                  </p>
                )}
              </div>

              {src.url && (
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-blue-400 transition-colors">
                  <span>Ver no {src.name}</span>
                  <ExternalLink className="w-3 h-3" />
                </div>
              )}
            </div>
          );

          if (src.url) {
            return (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl"
              >
                {cardContent}
              </a>
            );
          }

          return <div key={src.id}>{cardContent}</div>;
        })}
      </div>
    </section>
  );
}
