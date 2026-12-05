'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Camera,
  Upload,
  Link2,
  Loader2,
  Play,
  Info,
  Sparkles,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface SceneMatch {
  anilistId: number;
  title: string;
  nativeTitle: string;
  format: string;
  genres: string[];
  episode: number | null;
  from: number;
  to: number;
  similarity: number;
  videoUrl: string;
  imageUrl: string;
}

function formatTimestamp(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function SceneSearchClient() {
  const [imageUrl, setImageUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SceneMatch[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const searchByFile = async (file: File) => {
    setError(null);
    setLoading(true);
    setHasSearched(true);
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/tracemoe', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Falha ao buscar cena.');
      }
      setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao analisar imagem.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const searchByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = imageUrl.trim();
    if (!trimmed) return;

    setError(null);
    setLoading(true);
    setHasSearched(true);
    setPreviewUrl(trimmed);

    try {
      const res = await fetch('/api/tracemoe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Falha ao buscar cena pela URL.');
      }
      setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao analisar URL.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Suporte a Ctrl+V (colar print direto da área de transferência)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            searchByFile(file);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  return (
    <div className="space-y-10">
      {/* Upload & URL Box */}
      <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-6 md:p-8 space-y-6">
        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file && file.type.startsWith('image/')) {
              searchByFile(file);
            }
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          className="border-2 border-dashed border-white/15 hover:border-blue-500/60 bg-slate-950/60 rounded-2xl p-8 text-center transition-colors cursor-pointer group"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) searchByFile(file);
            }}
          />
          <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-white mb-1">
            Arraste um print aqui, clique para enviar ou aperte <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/10 text-[11px]">Ctrl+V</kbd>
          </p>
          <p className="text-xs text-slate-400">
            PNG, JPG, WebP ou GIF até 5 MB • Evite imagens com muitas legendas cortadas ou filtros pesados.
          </p>
        </div>

        {/* URL Form */}
        <form onSubmit={searchByUrl} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-950/70 border border-white/10 focus-within:border-blue-500 rounded-xl transition-colors">
            <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Ou cole a URL direta de uma imagem (https://...)"
              className="w-full bg-transparent border-none text-xs md:text-sm text-white placeholder:text-slate-500 focus:outline-none"
              aria-label="URL da imagem da cena"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !imageUrl.trim()}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            Buscar Cena
          </button>
        </form>
      </div>

      {/* Preview + Loading + Error */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 gap-3 bg-slate-900/30 border border-white/5 rounded-3xl">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            Analisando quadro em milhões de episódios...
          </p>
        </div>
      )}

      {error && !loading && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {!loading && hasSearched && !error && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
              <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
              Resultados Encontrados
            </h2>
            {previewUrl && (
              <div className="flex items-center gap-2.5 text-xs text-slate-400">
                <span>Sua imagem:</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Prévia enviada"
                  className="h-10 w-16 object-cover rounded-lg border border-white/10"
                />
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-10 text-center">
              <p className="text-sm text-slate-400">
                Nenhuma cena correspondente encontrada. Tente um print mais nítido e sem cortes extremos.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {results.map((match, idx) => {
                const isHighConfidence = match.similarity >= 87;
                return (
                  <article
                    key={`${match.anilistId}-${match.episode}-${match.from}-${idx}`}
                    className="bg-slate-900/50 border border-white/10 rounded-3xl overflow-hidden flex flex-col"
                  >
                    {/* Video / Frame Preview */}
                    <div className="relative aspect-video bg-black">
                      {match.videoUrl ? (
                        <video
                          src={match.videoUrl}
                          poster={match.imageUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : match.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={match.imageUrl}
                          alt={match.title}
                          className="w-full h-full object-cover"
                        />
                      ) : null}

                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                            isHighConfidence
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 inline mr-1" />
                          {match.similarity}% similar
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <span className="px-2 py-0.5 rounded bg-blue-600/15 text-blue-400">
                            {match.format}
                          </span>
                          {match.episode && (
                            <span className="px-2 py-0.5 rounded bg-white/5 text-white">
                              Episódio {match.episode}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-slate-300 tabular-nums">
                            <Clock className="w-3 h-3 text-blue-400" />
                            {formatTimestamp(match.from)} – {formatTimestamp(match.to)}
                          </span>
                        </div>

                        <h3 className="text-base font-black text-white line-clamp-1">
                          {match.title}
                        </h3>
                        {match.nativeTitle && (
                          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                            {match.nativeTitle}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
                        <Link
                          href={`/anime/${match.anilistId}`}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
                        >
                          <Info className="w-3.5 h-3.5" />
                          Ver Ficha
                        </Link>
                        {match.episode && (
                          <Link
                            href={`/player/${match.anilistId}/${match.episode}`}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Assistir EP {match.episode}
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
