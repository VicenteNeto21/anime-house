import Image from 'next/image';
import { BookOpen, ExternalLink } from 'lucide-react';
import type { Anime } from '@/lib/api';
import type { MangaDexInfo } from '@/lib/mangadex';

export type EnrichedAdaptation = NonNullable<Anime['adaptations']>[number] & {
  mangadex?: MangaDexInfo | null;
};

interface AnimeAdaptationCardProps {
  adaptations?: EnrichedAdaptation[];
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
        {adaptations.map((item) => {
          const volumes = item.volumes || item.mangadex?.lastVolume;
          const chapters = item.chapters || item.mangadex?.lastChapter;
          const statusLabel = item.mangadex?.status || item.status;

          return (
            <div
              key={item.id}
              className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/40 border border-white/10 hover:border-blue-500/40 hover:bg-slate-900/70 transition-colors group"
            >
              <a
                href={`https://anilist.co/manga/${item.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="relative w-16 h-24 rounded-xl overflow-hidden bg-slate-800 shrink-0 border border-white/5"
              >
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
              </a>

              <div className="min-w-0 flex-grow">
                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                  <span className="px-2 py-0.5 rounded bg-blue-600/15 text-blue-400 text-[9px] font-black uppercase tracking-wider">
                    {item.format}
                  </span>
                  {statusLabel && (
                    <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300 text-[9px] font-bold uppercase tracking-wider">
                      {statusLabel}
                    </span>
                  )}
                </div>

                <a
                  href={`https://anilist.co/manga/${item.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-bold text-white hover:text-blue-400 transition-colors line-clamp-2 block"
                >
                  {item.title}
                </a>

                {(volumes || chapters) && (
                  <p className="text-[11px] font-medium text-slate-400 mt-1">
                    {[
                      volumes ? `${volumes} volumes` : null,
                      chapters ? `${chapters} capítulos` : null,
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 mt-2.5">
                  <a
                    href={`https://anilist.co/manga/${item.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-300 hover:text-blue-400 transition-colors"
                  >
                    AniList <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                  {item.mangadex?.url && (
                    <a
                      href={item.mangadex.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-orange-500/15 border border-orange-500/25 text-[10px] font-bold text-orange-400 hover:bg-orange-500/25 transition-colors"
                    >
                      MangaDex <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
