'use client';

import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Magnet,
  X,
  Search,
  Loader2,
  ArrowUp,
  ArrowDown,
  HardDrive,
  Play,
} from 'lucide-react';
import { sanitizeMagnetUri } from '@/lib/security/magnet';
import { calculateTitleSimilarity } from '@/lib/similarity';

export interface TorrentResult {
  title: string;
  magnet: string;
  size: string;
  seeders: number;
  leechers: number;
  source?: string;
  date?: string;
  uploader?: string;
  audio?: string[];
  subs?: string[];
}

function extractInfoHash(magnet: string): string {
  const match = magnet.match(/xt=urn:btih:([a-zA-Z0-9]+)/i);
  return match ? match[1].toLowerCase() : magnet;
}

function cleanReleaseTitle(title: string): string {
  return title
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\.(mkv|mp4|avi|srt|ass)$/i, ' ')
    .replace(/[._]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreTorrentResult(
  torrent: TorrentResult,
  targetTitles: string[],
  currentEp?: number
): number {
  let score = 0;

  // 1. Seeders (escala logarítmica para não deixar batch antigo dominar episódio exato)
  score += Math.log10(Math.max(0, torrent.seeders) + 1) * 18;
  if (torrent.seeders === 0) score -= 25;

  // 2. Similaridade com o título alvo (limpando [Fansub] e (1080p))
  const cleaned = cleanReleaseTitle(torrent.title);
  let bestSim = 0;
  for (const target of targetTitles) {
    if (!target) continue;
    bestSim = Math.max(bestSim, calculateTitleSimilarity(target, cleaned));
  }
  score += bestSim * 35;

  // 3. Match exato do número do episódio e penalidade para batch
  if (currentEp && currentEp > 0) {
    const epStr = String(currentEp);
    const epPad = epStr.padStart(2, '0');
    const exactEpRegex = new RegExp(
      `(?:^|[\\s\\-_\\[]|E|EP)(?:0*${epStr}|${epPad})(?:v\\d+)?(?=$|[\\s\\-_\\].(])`,
      'i'
    );
    const isBatch = /\b(batch|complete|season\s*\d+\s*[-–]|01\s*[-–~]\s*\d{2,3})\b/i.test(
      torrent.title
    );

    if (exactEpRegex.test(torrent.title) && !isBatch) {
      score += 45;
    } else if (isBatch) {
      score -= 30;
    }
  }

  // 4. Bônus leve por qualidade
  if (/\b1080p\b/i.test(torrent.title)) score += 6;
  else if (/\b720p\b/i.test(torrent.title)) score += 3;

  return score;
}

async function safeFetchTorrentApi(
  url: string
): Promise<{ results: TorrentResult[]; ok: boolean }> {
  try {
    const res = await fetch(url);
    if (!res.ok) return { results: [], ok: false };
    const data = (await res.json()) as { results?: TorrentResult[] };
    return {
      results: Array.isArray(data.results) ? data.results : [],
      ok: true,
    };
  } catch {
    return { results: [], ok: false };
  }
}

function parseLanguagesFromTitle(title: string) {
  const audio: string[] = [];
  const subs: string[] = [];
  const lowerTitle = title.toLowerCase();

  if (lowerTitle.match(/\b(pt-br|ptbr|portugues|dublado|dual[\s-]?audio.*pt)\b/)) {
    audio.push('PT-BR');
  }
  if (lowerTitle.match(/\b(eng|english|dual[\s-]?audio|multi[\s-]?audio)\b/)) {
    audio.push('EN');
  }
  if (lowerTitle.match(/\b(jap|jp|japanese|raw)\b/)) {
    audio.push('JP');
  }

  if (lowerTitle.match(/\b(pt-br|ptbr|legendado|legenda pt)\b/)) {
    subs.push('PT-BR');
  }
  if (lowerTitle.match(/\b(eng|english|multisubs?|multi-subs?|subsplease|erai-raws)\b/)) {
    subs.push('EN');
  }

  return { audio, subs };
}

interface TorrentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultQuery: string;
  onSelectMagnet: (magnetUrl: string) => void;
  animeTitles?: { english?: string; romaji?: string; native?: string };
  currentEp?: number;
}

const AUDIO_OPTIONS: Array<{ id: 'RAW' | 'DUB' | 'MULTI'; label: string }> = [
  { id: 'RAW', label: 'Legendado' },
  { id: 'DUB', label: 'Dublado PT' },
  { id: 'MULTI', label: 'Multi-Áudio' },
];

export default function TorrentModal({
  isOpen,
  onClose,
  defaultQuery,
  onSelectMagnet,
  animeTitles,
  currentEp,
}: TorrentModalProps) {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [audioType, setAudioType] = useState<'RAW' | 'DUB' | 'MULTI'>('RAW');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');

  const {
    data: results = [],
    isFetching: loading,
    error: queryError,
  } = useQuery<TorrentResult[]>({
    queryKey: ['torrent-search', submittedQuery, audioType],
    enabled: isOpen && Boolean(submittedQuery.trim()),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const searchQuery = submittedQuery.trim();
      const searchCategory = audioType === 'RAW' ? '1_2' : '1_0';

      let queries = [searchQuery];
      if (audioType === 'DUB' && !searchQuery.toLowerCase().match(/(dublado|pt-br)/)) {
        queries = [`${searchQuery} PT-BR`, `${searchQuery} Dublado`];
      } else if (
        audioType === 'MULTI' &&
        !searchQuery.toLowerCase().match(/(multi-audio|dual-audio|multi)/)
      ) {
        queries = [`${searchQuery} Dual-Audio`, `${searchQuery} Multi-Audio`];
      }

      const runQueries = async (qList: string[]) => {
        const urls: string[] = [];
        qList.forEach((q) => {
          urls.push(`/api/nyaa?q=${encodeURIComponent(q)}&c=${searchCategory}`);
          urls.push(`/api/animetosho?q=${encodeURIComponent(q)}`);
          urls.push(`/api/nekobt?q=${encodeURIComponent(q)}`);
          urls.push(`/api/tokyotoshokan?q=${encodeURIComponent(q)}`);
          urls.push(`/api/piratebay?q=${encodeURIComponent(q)}`);
        });

        const settled = await Promise.all(urls.map((u) => safeFetchTorrentApi(u)));
        const okCount = settled.filter((s) => s.ok).length;
        const items = settled.flatMap((s) => s.results);
        return { items, okCount };
      };

      let { items: combinedResults, okCount } = await runQueries(queries);

      // Fallback automático com título alternativo (EN/Romaji) se não veio nada
      if (combinedResults.length === 0 && animeTitles) {
        const epSuffix = currentEp ? ` ${currentEp.toString().padStart(2, '0')}` : '';
        const altCandidates = [animeTitles.english, animeTitles.romaji]
          .map((t) => t?.trim())
          .filter((t): t is string => Boolean(t))
          .map((t) => `${t}${epSuffix}`)
          .filter((t) => t.toLowerCase() !== searchQuery.toLowerCase());

        if (altCandidates.length > 0) {
          const altRes = await runQueries([altCandidates[0]]);
          combinedResults = altRes.items;
          okCount += altRes.okCount;
        }
      }

      if (okCount === 0 && combinedResults.length === 0) {
        throw new Error('Fontes de torrent temporariamente indisponíveis. Tente novamente.');
      }

      // Enriquecer idiomas e deduplicar por InfoHash (mantendo maior seeders)
      const byHash = new Map<string, TorrentResult>();
      for (const raw of combinedResults) {
        if (!raw.magnet || !raw.title) continue;
        const parsed = parseLanguagesFromTitle(raw.title);
        const enriched: TorrentResult = {
          ...raw,
          audio: raw.audio?.length ? raw.audio : parsed.audio,
          subs: raw.subs?.length ? raw.subs : parsed.subs,
        };
        const hash = extractInfoHash(enriched.magnet);
        const existing = byHash.get(hash);
        if (!existing || enriched.seeders > existing.seeders) {
          byHash.set(hash, enriched);
        }
      }

      const targetTitles = [
        searchQuery,
        animeTitles?.english || '',
        animeTitles?.romaji || '',
      ].filter(Boolean);

      const uniqueResults = Array.from(byHash.values());
      uniqueResults.sort(
        (a, b) =>
          scoreTorrentResult(b, targetTitles, currentEp) -
          scoreTorrentResult(a, targetTitles, currentEp)
      );

      return uniqueResults;
    },
  });

  const error = queryError instanceof Error ? queryError.message : '';

  const triggerSearch = (searchQuery: string) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSourceFilter('ALL');
    setSubmittedQuery(trimmed);
  };

  useEffect(() => {
    if (isOpen && defaultQuery) {
      setQuery(defaultQuery);
      setSubmittedQuery(defaultQuery.trim());
      setSourceFilter('ALL');
    }
  }, [isOpen, defaultQuery]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const availableSources = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of results) {
      const key = (r.source || 'Outro').toUpperCase();
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries());
  }, [results]);

  const filteredResults = useMemo(() => {
    if (sourceFilter === 'ALL') return results;
    return results.filter((r) => (r.source || '').toUpperCase() === sourceFilter);
  }, [results, sourceFilter]);

  const quickTitles = useMemo(() => {
    if (!animeTitles) return [];
    const seen = new Set<string>();
    const list: Array<{ label: string; title: string }> = [];
    const add = (label: string, title?: string) => {
      const clean = title?.trim();
      if (!clean || seen.has(clean.toLowerCase())) return;
      seen.add(clean.toLowerCase());
      list.push({ label, title: clean });
    };
    add('EN', animeTitles.english);
    add('Romaji', animeTitles.romaji);
    add('JP', animeTitles.native);
    return list;
  }, [animeTitles]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      >
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full sm:max-w-2xl bg-[#0a0f1c] border border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        >
          {/* Mobile drag handle */}
          <div className="sm:hidden flex justify-center pt-2.5">
            <span className="w-10 h-1 rounded-full bg-white/15" />
          </div>

          {/* Header */}
          <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/25 flex items-center justify-center">
                <Magnet className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white leading-tight">Buscar Torrent</h2>
                <p className="text-[11px] text-slate-400">Reprodução direta P2P via Webtor</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Busca + Filtros */}
          <div className="p-4 border-b border-white/5 bg-slate-950/50 space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerSearch(query);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-slate-900/90 text-sm text-white border border-white/10 rounded-xl pl-10 pr-3 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Ex: Jujutsu Kaisen 05"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-4 sm:px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-colors disabled:opacity-50 shrink-0 flex items-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Buscar'}
              </button>
            </form>

            {/* Linha compacta de áudio + atalhos */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-xl bg-slate-900 p-1 border border-white/5">
                {AUDIO_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAudioType(opt.id)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      audioType === opt.id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {quickTitles.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {quickTitles.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        const epSuffix = currentEp
                          ? ` ${currentEp.toString().padStart(2, '0')}`
                          : '';
                        const nextQ = `${item.title}${epSuffix}`;
                        setQuery(nextQ);
                        triggerSearch(nextQ);
                      }}
                      title={item.title}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-medium text-slate-300 hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Filtro por fonte (apenas quando há resultados) */}
            {!loading && availableSources.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pt-1">
                <button
                  type="button"
                  onClick={() => setSourceFilter('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                    sourceFilter === 'ALL'
                      ? 'bg-white/15 text-white'
                      : 'bg-white/[0.03] text-slate-400 hover:text-white'
                  }`}
                >
                  Todas ({results.length})
                </button>
                {availableSources.map(([src, count]) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSourceFilter(src)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                      sourceFilter === src
                        ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40'
                        : 'bg-white/[0.03] text-slate-400 hover:text-white'
                    }`}
                  >
                    {src} ({count})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Lista de Resultados */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {error && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 text-center">
                {error}
              </div>
            )}

            {loading && (
              <div className="space-y-2.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 rounded-2xl bg-slate-900/60 border border-white/5 animate-pulse"
                  />
                ))}
              </div>
            )}

            {!loading && !error && filteredResults.length === 0 && submittedQuery && (
              <div className="py-12 text-center text-xs text-slate-400">
                Nenhum torrent encontrado para <strong className="text-white">&ldquo;{submittedQuery}&rdquo;</strong>.
                Tente buscar pelo título em Inglês ou Romaji.
              </div>
            )}

            {!loading &&
              filteredResults.map((torrent, idx) => (
                <button
                  key={`${torrent.magnet}-${idx}`}
                  type="button"
                  onClick={() => {
                    const clean = sanitizeMagnetUri(torrent.magnet);
                    if (clean) {
                      onSelectMagnet(clean);
                      onClose();
                    }
                  }}
                  className="w-full text-left p-3.5 rounded-2xl bg-slate-900/50 hover:bg-slate-900 border border-white/5 hover:border-blue-500/40 transition-all group flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <h3 className="text-xs sm:text-sm font-semibold text-slate-100 group-hover:text-blue-400 line-clamp-2 leading-snug transition-colors">
                      {torrent.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <ArrowUp className="w-3 h-3" />
                        {torrent.seeders}
                      </span>
                      <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                        <ArrowDown className="w-3 h-3" />
                        {torrent.leechers}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <HardDrive className="w-3 h-3 text-slate-500" />
                        {torrent.size}
                      </span>
                      {torrent.source && (
                        <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] font-semibold text-slate-300">
                          {torrent.source}
                        </span>
                      )}
                      {torrent.subs?.slice(0, 2).map((lang) => (
                        <span
                          key={`sub-${lang}`}
                          className="px-1.5 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-[10px] font-semibold text-blue-300"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="w-9 h-9 rounded-xl bg-white/5 group-hover:bg-blue-600 text-slate-400 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                </button>
              ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
