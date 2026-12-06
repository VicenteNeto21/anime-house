'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Sparkles, Play, X, ExternalLink } from 'lucide-react';
import type { SakugaClip } from '@/lib/sakugabooru';

interface AnimeSakugaProps {
  clips: SakugaClip[];
  animeTitle: string;
}

export default function AnimeSakuga({ clips, animeTitle }: AnimeSakugaProps) {
  const [activeClip, setActiveClip] = useState<SakugaClip | null>(null);

  if (!clips || clips.length === 0) return null;

  return (
    <section id="sakuga-clips">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Destaques de Animação (Sakuga)
        </h2>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
          Sakugabooru
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {clips.map((clip, idx) => (
          <button
            key={clip.id}
            type="button"
            onClick={() => setActiveClip(clip)}
            className="group relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-white/10 hover:border-blue-500/50 transition-colors cursor-pointer"
            aria-label={`Assistir clipe de animação ${idx + 1} de ${animeTitle}`}
          >
            <Image
              src={clip.previewUrl}
              alt={`${animeTitle} - Sakuga ${idx + 1}`}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors flex items-center justify-center">
              <div className="w-9 h-9 rounded-full bg-blue-600/90 text-white flex items-center justify-center">
                <Play className="w-4 h-4 fill-current ml-0.5" />
              </div>
            </div>
          </button>
        ))}
      </div>

      {activeClip && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveClip(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Clipe Sakuga de ${animeTitle}`}
        >
          <div
            className="w-full max-w-4xl bg-slate-900 border border-white/10 rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <span className="text-xs font-black uppercase tracking-wider text-white">
                {animeTitle} • Sakuga #{activeClip.id}
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={activeClip.postUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-400 hover:underline"
                >
                  Créditos no Sakugabooru <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setActiveClip(null)}
                  aria-label="Fechar clipe"
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="aspect-video bg-black">
              <video
                src={activeClip.videoUrl}
                poster={activeClip.previewUrl}
                controls
                autoPlay
                loop
                playsInline
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
