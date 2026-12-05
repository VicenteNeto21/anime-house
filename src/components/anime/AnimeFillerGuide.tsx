import { CheckCircle2, AlertTriangle, Film } from 'lucide-react';
import type { EpisodeGuideData } from '@/lib/jikan';

interface AnimeFillerGuideProps {
  guide: EpisodeGuideData | null;
}

export default function AnimeFillerGuide({ guide }: AnimeFillerGuideProps) {
  if (!guide || guide.totalAnalyzed === 0) return null;

  const canonPct = Math.round((guide.canonCount / guide.totalAnalyzed) * 100);
  const fillerPct = Math.round((guide.fillerEpisodes.length / guide.totalAnalyzed) * 100);
  const recapPct = Math.max(0, 100 - canonPct - fillerPct);
  const isPureCanon = guide.fillerEpisodes.length === 0 && guide.recapEpisodes.length === 0;

  return (
    <section id="filler-guide">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Guia Canon &amp; Fillers
        </h2>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          {guide.totalAnalyzed} episódios analisados{guide.hasMorePages ? '+' : ''}
        </span>
      </div>

      <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {isPureCanon ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>100% Canon • Sem episódios Filler</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-bold">
              <AlertTriangle className="w-4 h-4" />
              <span>
                {guide.fillerEpisodes.length} Filler{guide.fillerEpisodes.length === 1 ? '' : 's'}
                {guide.recapEpisodes.length > 0 ? ` • ${guide.recapEpisodes.length} Recap` : ''}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
            <span className="text-emerald-400">Canon: {guide.canonCount} ({canonPct}%)</span>
            {guide.fillerEpisodes.length > 0 && (
              <span className="text-amber-400">Filler: {guide.fillerEpisodes.length} ({fillerPct}%)</span>
            )}
            {guide.recapEpisodes.length > 0 && (
              <span className="text-blue-400">Recap: {guide.recapEpisodes.length} ({recapPct}%)</span>
            )}
          </div>
        </div>

        {/* Barra proporcional */}
        <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-800">
          {canonPct > 0 && (
            <div className="bg-emerald-500 h-full" style={{ width: `${canonPct}%` }} title={`Canon: ${canonPct}%`} />
          )}
          {fillerPct > 0 && (
            <div className="bg-amber-500 h-full" style={{ width: `${fillerPct}%` }} title={`Filler: ${fillerPct}%`} />
          )}
          {recapPct > 0 && (
            <div className="bg-blue-500 h-full" style={{ width: `${recapPct}%` }} title={`Recap: ${recapPct}%`} />
          )}
        </div>

        {/* Lista de episódios Filler / Recap */}
        {guide.fillerEpisodes.length > 0 && (
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-amber-400 mb-2.5 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              Episódios Filler (Opcionais):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {guide.fillerEpisodes.slice(0, 40).map((ep) => (
                <span
                  key={ep}
                  className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-[11px] font-bold text-amber-300 tabular-nums"
                >
                  Ep {ep}
                </span>
              ))}
              {guide.fillerEpisodes.length > 40 && (
                <span className="px-2 py-0.5 text-[11px] font-bold text-slate-400">
                  +{guide.fillerEpisodes.length - 40} outros
                </span>
              )}
            </div>
          </div>
        )}

        {guide.recapEpisodes.length > 0 && (
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-2.5">
              Episódios de Recapitulação (Recap):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {guide.recapEpisodes.slice(0, 24).map((ep) => (
                <span
                  key={ep}
                  className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-[11px] font-bold text-blue-300 tabular-nums"
                >
                  Ep {ep}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
