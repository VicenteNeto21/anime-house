import Image from 'next/image';
import { BookOpen, ExternalLink } from 'lucide-react';
import type { Anime } from '@/lib/api';

interface AnimeAdaptationCardProps {
  adaptations?: Anime['adaptations'];
  source?: string;
}

export default function AnimeAdaptationCard({ adaptations, source }: AnimeAdaptationCardProps) {
  if (!adaptations || adaptations.length === 0) return null;

  return (
    <section id="adaptation-source">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Material Original (Mangá / Novel)
        </h2>
        {source && source !== 'N/A' && (
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white/5 px-3 py-1 rounded-lg">
            Fonte: {source}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {adaptations.map((item) => (
          <a
            key={item.id}
            href={`https://anilist.co/manga/${item.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/40 border border-white/10 hover:border-blue-500/40 hover:bg-slate-900/70 transition-colors group"
          >
            <div className="relative w-16 h-24 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-white/5">
              {item.poster ? (
                <Image
                  src={item.poster}
                  alt={item.title}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                  <BookOpen className="w-5 h-5" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-grow">
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <span className="px-2 py-0.5 rounded bg-blue-600/15 text-blue-400 text-[9px] font-black uppercase tracking-wider">
                  {item.format}
                </span>
                <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300 text-[9px] font-bold uppercase tracking-wider">
                  {item.status}
                </span>
              </div>

              <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-2">
                {item.title}
              </h3>

              {(item.volumes || item.chapters) && (
                <p className="text-[11px] font-medium text-slate-400 mt-1.5">
                  {[
                    item.volumes ? `${item.volumes} volumes` : null,
                    item.chapters ? `${item.chapters} capítulos` : null,
                  ]
                    .filter(Boolean)
                    .join(' • ')}
                </p>
              )}
            </div>

            <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-blue-400 shrink-0 transition-colors" />
          </a>
        ))}
      </div>
    </section>
  );
}
