'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { AniListAPI } from '@/lib/api';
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
  X,
  CheckCircle2,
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
  const secs = Math.floor(totalSeconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function formatTimeRange(from: number, to: number): string {
  const start = formatTimestamp(from);
  const end = formatTimestamp(to);
  return start === end ? start : `${start} – ${end}`;
}

function translateFormat(format: string): string {
  return AniListAPI.maps.formats[format] || format;
}

function translateGenre(genre: string): string {
  return AniListAPI.maps.genres[genre] || genre;
}

export default function SceneSearchClient() {
  const [imageUrl, setImageUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SceneMatch[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetSearch = () => {
    setImageUrl('');
    setPreviewUrl(null);
    setResults([]);
    setError(null);
    setHasSearched(false);
  };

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

  const topMatch = results[0];
  const otherMatches = results.slice(1);

  return (
    <div className="space-y-8">
      {/* Upload & URL Box */}
      <div className="bg-slate-900/50 border border-white/10 rounded-3xl p-5 md:p-7 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-stretch">
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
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
            className={`border-2 border-dashed rounded-2xl p-7 text-center transition-all cursor-pointer group flex flex-col items-center justify-center ${
              isDragging
                ? 'border-blue-400 bg-blue-600/10'
                : 'border-white/15 hover:border-blue-500/60 bg-slate-950/60'
            }`}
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
            <div className="w-12 h-12 mb-3 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-white mb-1">
              Arraste um print aqui, clique para enviar ou aperte{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-white/10 text-[11px]">
                Ctrl+V
              </kbd>
            </p>
            <p className="text-xs text-slate-400">
              PNG, JPG, WebP ou GIF até 5 MB
            </p>
          </div>

          {/* Preview quando já enviou imagem */}
          {previewUrl && (
            <div className="relative w-full md:w-56 rounded-2xl overflow-hidden border border-white/10 bg-slate-950 flex flex-col">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Imagem enviada"
                className="w-full h-36 md:h-full object-cover"
              />
              <button
                type="button"
                onClick={resetSearch}
                aria-label="Limpar busca"
                title="Limpar imagem"
                className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/75 border border-white/15 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[9px] font-black uppercase tracking-wider text-slate-200">
                Sua imagem
              </span>
            </div>
          )}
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

        {/* Dicas rápidas antes da primeira busca */}
        {!hasSearched && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            {[
              'Use prints horizontais (16:9) originais',
              'Evite imagens com cortes ou filtros pesados',
              'Quanto menos legendas na tela, maior a precisão',
            ].map((tip) => (
              <div
                key={tip}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/50 border border-white/5 text-[11px] text-slate-400"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-14 gap-3 bg-slate-900/30 border border-white/5 rounded-3xl">
          <Loader2 className="w-9 h-9 text-blue-500 animate-spin" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-300">
            Analisando quadro em milhões de episódios...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      {!loading && hasSearched && !error && (
        <section className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg sm:text-xl font-black text-white uppercase tracking-widest flex items-center gap-3">
              <span className="w-1.5 h-6 bg-blue-600 rounded-full" />
              Resultados ({results.length})
            </h2>
          </div>

          {!topMatch ? (
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-10 text-center">
              <p className="text-sm text-slate-400">
                Nenhuma cena correspondente encontrada. Tente um print mais nítido e sem cortes extremos.
              </p>
            </div>
          ) : (
            <>
              {/* Melhor Resultado em Destaque */}
              <article className="bg-gradient-to-br from-slate-900/90 to-[#0b1326] border border-blue-500/30 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                <div className="relative aspect-video lg:col-span-7 bg-black">
                  {topMatch.videoUrl ? (
                    <video
                      src={topMatch.videoUrl}
                      poster={topMatch.imageUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : topMatch.imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={topMatch.imageUrl}
                      alt={topMatch.title}
                      className="w-full h-full object-cover"
                    />
                  ) : null}

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white shadow-lg">
                      Melhor Correspondência
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider bg-slate-950/90 backdrop-blur-md border shadow-lg ${
                        topMatch.similarity >= 87
                          ? 'text-emerald-300 border-emerald-400/60'
                          : 'text-amber-300 border-amber-400/60'
                      }`}
                    >
                      <Sparkles className="w-3 h-3 inline mr-1" />
                      {topMatch.similarity}% similar
                    </span>
                  </div>
                </div>

                <div className="p-6 lg:col-span-5 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span className="px-2 py-0.5 rounded bg-blue-600/20 text-blue-300">
                        {translateFormat(topMatch.format)}
                      </span>
                      {topMatch.episode && (
                        <span className="px-2 py-0.5 rounded bg-white/10 text-white">
                          Episódio {topMatch.episode}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-slate-200 tabular-nums">
                        <Clock className="w-3 h-3 text-blue-400" />
                        {formatTimeRange(topMatch.from, topMatch.to)}
                      </span>
                    </div>

                    <h3 className="text-xl font-black text-white leading-tight">
                      {topMatch.title}
                    </h3>
                    {topMatch.nativeTitle && (
                      <p className="text-xs text-slate-400 mt-1">{topMatch.nativeTitle}</p>
                    )}

                    {topMatch.genres && topMatch.genres.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {topMatch.genres.slice(0, 4).map((g) => (
                          <span
                            key={g}
                            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-[10px] font-bold text-slate-300"
                          >
                            {translateGenre(g)}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-white/5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-black">
                        <span className="text-slate-400 uppercase tracking-wider">Similaridade</span>
                        <span
                          className={
                            topMatch.similarity >= 87 ? 'text-emerald-400' : 'text-amber-400'
                          }
                        >
                          {topMatch.similarity}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            topMatch.similarity >= 87 ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(0, topMatch.similarity))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-4 border-t border-white/10">
                    <Link
                      href={`/anime/${topMatch.anilistId}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-colors"
                    >
                      <Info className="w-3.5 h-3.5" />
                      Ver Ficha
                    </Link>
                    {topMatch.episode && (
                      <Link
                        href={`/player/${topMatch.anilistId}/${topMatch.episode}`}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Assistir EP {topMatch.episode}
                      </Link>
                    )}
                  </div>
                </div>
              </article>

              {/* Outros Resultados */}
              {otherMatches.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {otherMatches.map((match, idx) => {
                    const isHighConfidence = match.similarity >= 87;
                    return (
                      <article
                        key={`${match.anilistId}-${match.episode}-${match.from}-${idx}`}
                        className="bg-slate-900/60 border border-white/10 rounded-3xl overflow-hidden flex flex-col"
                      >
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

                          <div className="absolute top-3 left-3">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider bg-slate-950/90 backdrop-blur-md border shadow-lg ${
                                isHighConfidence
                                  ? 'text-emerald-300 border-emerald-400/60'
                                  : 'text-amber-300 border-amber-400/60'
                              }`}
                            >
                              <Sparkles className="w-3 h-3 inline mr-1" />
                              {match.similarity}% similar
                            </span>
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-blue-600/15 text-blue-400">
                                  {translateFormat(match.format)}
                                </span>
                                {match.episode && (
                                  <span className="px-2 py-0.5 rounded bg-white/5 text-white">
                                    Episódio {match.episode}
                                  </span>
                                )}
                              </div>
                              <span
                                className={`font-black ${
                                  isHighConfidence ? 'text-emerald-400' : 'text-amber-400'
                                }`}
                              >
                                {match.similarity}%
                              </span>
                            </div>

                            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mb-3">
                              <div
                                className={`h-full rounded-full ${
                                  isHighConfidence ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}
                                style={{ width: `${Math.min(100, Math.max(0, match.similarity))}%` }}
                              />
                            </div>

                            <h3 className="text-base font-black text-white line-clamp-1">
                              {match.title}
                            </h3>
                            {match.nativeTitle && (
                              <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                                {match.nativeTitle}
                              </p>
                            )}
                            <p className="inline-flex items-center gap-1 text-[11px] text-slate-300 tabular-nums mt-2">
                              <Clock className="w-3 h-3 text-blue-400" />
                              {formatTimeRange(match.from, match.to)}
                            </p>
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
            </>
          )}
        </section>
      )}
    </div>
  );
}
