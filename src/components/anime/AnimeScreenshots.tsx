'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Camera, X, Maximize2 } from 'lucide-react';
import type { ShikimoriScreenshot } from '@/lib/shikimori';

interface AnimeScreenshotsProps {
  screenshots: ShikimoriScreenshot[];
  animeTitle: string;
}

export default function AnimeScreenshots({
  screenshots,
  animeTitle,
}: AnimeScreenshotsProps) {
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  if (!screenshots || screenshots.length === 0) return null;

  return (
    <section id="screenshots">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
          Galeria de Cenas
        </h2>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5 text-blue-500" />
          Shikimori HD
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {screenshots.map((shot, idx) => (
          <button
            key={shot.preview}
            type="button"
            onClick={() => setSelectedUrl(shot.original)}
            className="group relative aspect-video rounded-xl overflow-hidden bg-slate-900 border border-white/10 hover:border-blue-500/50 transition-colors cursor-pointer"
            aria-label={`Ampliar cena ${idx + 1} de ${animeTitle}`}
          >
            <Image
              src={shot.preview}
              alt={`${animeTitle} - Cena ${idx + 1}`}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Maximize2 className="w-5 h-5 text-white" />
            </div>
          </button>
        ))}
      </div>

      {selectedUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedUrl(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Cena ampliada de ${animeTitle}`}
        >
          <button
            type="button"
            onClick={() => setSelectedUrl(null)}
            aria-label="Fechar imagem"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-slate-900 border border-white/10 text-white hover:bg-slate-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="relative w-full max-w-5xl aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={selectedUrl}
              alt={animeTitle}
              fill
              unoptimized
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
